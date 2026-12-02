import { pool } from "../config/db.js";
import { AppError } from "../middleware/errorHandler.js";

const BASE_SELECT = `
  SELECT
    g.complaint_id    AS complaintId,
    c.category_name   AS category,
    sc.sub_category_name AS subCategory,
    w.ward_name       AS wardName,
    gs.status_name    AS status,
    st.staff_name     AS staffName,
    g.staff_remarks   AS staffRemarks,
    g.grievance_date  AS grievanceDate,
    g.grievance_year  AS year,
    sf.file_name      AS sourceFile,
    g.source_row_id   AS sourceRowId,
    g.created_at      AS createdAt,
    g.updated_at      AS updatedAt
  FROM grievances g
  INNER JOIN sub_categories sc ON g.sub_category_id = sc.sub_category_id
  INNER JOIN categories c      ON sc.category_id    = c.category_id
  INNER JOIN wards w           ON g.ward_id         = w.ward_id
  INNER JOIN source_files sf   ON g.source_file_id  = sf.source_file_id
  LEFT JOIN  staff st          ON g.staff_id        = st.staff_id
  LEFT JOIN  grievance_statuses gs ON g.status_id   = gs.status_id
`;

function escapeLikePattern(term) {
  return term.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

function buildWhereClause(filters) {
  const conditions = [];
  const params = [];

  if (filters.year !== null) {
    conditions.push("g.grievance_year = ?");
    params.push(filters.year);
  }
  if (filters.category) {
    conditions.push("c.category_name = ?");
    params.push(filters.category);
  }
  if (filters.subCategory) {
    conditions.push("sc.sub_category_name = ?");
    params.push(filters.subCategory);
  }
  if (filters.ward) {
    conditions.push("w.ward_name = ?");
    params.push(filters.ward);
  }
  if (filters.status) {
    if (filters.status.toLowerCase() === "unassigned") {
      conditions.push("g.status_id IS NULL");
    } else {
      conditions.push("gs.status_name = ?");
      params.push(filters.status);
    }
  }
  if (filters.staff) {
    if (filters.staff.toLowerCase() === "unassigned") {
      conditions.push("g.staff_id IS NULL");
    } else {
      conditions.push("st.staff_name = ?");
      params.push(filters.staff);
    }
  }
  if (filters.search) {
    const likeTerm = `%${escapeLikePattern(filters.search)}%`;
    conditions.push(
      `(CAST(g.complaint_id AS CHAR) LIKE ? ESCAPE '\\\\'
        OR g.staff_remarks LIKE ? ESCAPE '\\\\'
        OR c.category_name LIKE ? ESCAPE '\\\\'
        OR sc.sub_category_name LIKE ? ESCAPE '\\\\'
        OR w.ward_name LIKE ? ESCAPE '\\\\')`
    );
    params.push(likeTerm, likeTerm, likeTerm, likeTerm, likeTerm);
  }

  const whereSql =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  return { whereSql, params };
}

/**
 * Resolves a single-column lookup table row by name, inserting if missing
 * (re-selecting on duplicate key race conditions).
 */
async function resolveOrCreateLookup(conn, { table, idCol, nameCol, nameValue }) {
  const [existing] = await conn.query(
    `SELECT ${idCol} AS id FROM ${table} WHERE ${nameCol} = ? LIMIT 1`,
    [nameValue]
  );
  if (existing.length > 0) {
    return existing[0].id;
  }

  try {
    const [inserted] = await conn.query(
      `INSERT INTO ${table} (${nameCol}) VALUES (?)`,
      [nameValue]
    );
    return inserted.insertId;
  } catch (err) {
    if (err?.code === "ER_DUP_ENTRY") {
      const [retry] = await conn.query(
        `SELECT ${idCol} AS id FROM ${table} WHERE ${nameCol} = ? LIMIT 1`,
        [nameValue]
      );
      if (retry.length > 0) return retry[0].id;
    }
    throw err;
  }
}

async function resolveOrCreateSubCategory(conn, categoryId, subCategoryName) {
  const [existing] = await conn.query(
    `SELECT sub_category_id AS id
     FROM sub_categories
     WHERE category_id = ? AND sub_category_name = ?
     LIMIT 1`,
    [categoryId, subCategoryName]
  );
  if (existing.length > 0) {
    return existing[0].id;
  }

  try {
    const [inserted] = await conn.query(
      `INSERT INTO sub_categories (category_id, sub_category_name) VALUES (?, ?)`,
      [categoryId, subCategoryName]
    );
    return inserted.insertId;
  } catch (err) {
    if (err?.code === "ER_DUP_ENTRY") {
      const [retry] = await conn.query(
        `SELECT sub_category_id AS id
         FROM sub_categories
         WHERE category_id = ? AND sub_category_name = ?
         LIMIT 1`,
        [categoryId, subCategoryName]
      );
      if (retry.length > 0) return retry[0].id;
    }
    throw err;
  }
}

async function resolveOrCreateSourceFile(conn, fileName, datasetYear) {
  const [existing] = await conn.query(
    `SELECT source_file_id AS id FROM source_files WHERE file_name = ? LIMIT 1`,
    [fileName]
  );
  if (existing.length > 0) {
    return existing[0].id;
  }

  try {
    const [inserted] = await conn.query(
      `INSERT INTO source_files (file_name, dataset_year) VALUES (?, ?)`,
      [fileName, datasetYear]
    );
    return inserted.insertId;
  } catch (err) {
    if (err?.code === "ER_DUP_ENTRY") {
      const [retry] = await conn.query(
        `SELECT source_file_id AS id FROM source_files WHERE file_name = ? LIMIT 1`,
        [fileName]
      );
      if (retry.length > 0) return retry[0].id;
    }
    throw err;
  }
}

export async function listGrievances({
  page,
  limit,
  offset,
  filters,
  sortColumn,
  sortOrder,
}) {
  const { whereSql, params } = buildWhereClause(filters);

  const countSql = `
    SELECT COUNT(*) AS total
    FROM grievances g
    INNER JOIN sub_categories sc ON g.sub_category_id = sc.sub_category_id
    INNER JOIN categories c      ON sc.category_id    = c.category_id
    INNER JOIN wards w           ON g.ward_id         = w.ward_id
    LEFT JOIN  staff st          ON g.staff_id        = st.staff_id
    LEFT JOIN  grievance_statuses gs ON g.status_id   = gs.status_id
    ${whereSql}
  `;

  const dataSql = `
    ${BASE_SELECT}
    ${whereSql}
    ORDER BY ${sortColumn} ${sortOrder}, g.complaint_id ${sortOrder}
    LIMIT ? OFFSET ?
  `;

  const [[countRows], [rows]] = await Promise.all([
    pool.query(countSql, params),
    pool.query(dataSql, [...params, limit, offset]),
  ]);

  const total = Number(countRows[0]?.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    items: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

export async function getGrievanceById(complaintId, conn = pool) {
  const [rows] = await conn.query(
    `${BASE_SELECT} WHERE g.complaint_id = ? LIMIT 1`,
    [complaintId]
  );
  return rows[0] ?? null;
}

export async function createGrievance(payload) {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const categoryId = await resolveOrCreateLookup(conn, {
      table: "categories",
      idCol: "category_id",
      nameCol: "category_name",
      nameValue: payload.category,
    });

    const subCategoryId = await resolveOrCreateSubCategory(
      conn,
      categoryId,
      payload.subCategory
    );

    const wardId = await resolveOrCreateLookup(conn, {
      table: "wards",
      idCol: "ward_id",
      nameCol: "ward_name",
      nameValue: payload.ward,
    });

    const staffId = payload.staffName
      ? await resolveOrCreateLookup(conn, {
          table: "staff",
          idCol: "staff_id",
          nameCol: "staff_name",
          nameValue: payload.staffName,
        })
      : null;

    const statusId = payload.status
      ? await resolveOrCreateLookup(conn, {
          table: "grievance_statuses",
          idCol: "status_id",
          nameCol: "status_name",
          nameValue: payload.status,
        })
      : null;

    const datasetYear = Number.parseInt(payload.grievanceDate.slice(0, 4), 10);
    const sourceFileId = await resolveOrCreateSourceFile(
      conn,
      payload.sourceFile,
      datasetYear
    );

    // Determine next source_row_id safely inside transaction
    const [rowMax] = await conn.query(
      `SELECT COALESCE(MAX(source_row_id), 0) + 1 AS nextRowId
       FROM grievances
       WHERE source_file_id = ?
       FOR UPDATE`,
      [sourceFileId]
    );
    const sourceRowId = Number(rowMax[0].nextRowId);

    // Determine complaint_id if omitted
    let complaintId = payload.complaintId;
    if (complaintId === null) {
      const [idMax] = await conn.query(
        `SELECT COALESCE(MAX(complaint_id), 20771688) + 1 AS nextId
         FROM grievances
         FOR UPDATE`
      );
      complaintId = Number(idMax[0].nextId);
    }

    try {
      await conn.query(
        `INSERT INTO grievances (
           complaint_id, source_file_id, source_row_id,
           sub_category_id, ward_id, staff_id, status_id,
           grievance_date, staff_remarks
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          complaintId,
          sourceFileId,
          sourceRowId,
          subCategoryId,
          wardId,
          staffId,
          statusId,
          payload.grievanceDate,
          payload.staffRemarks,
        ]
      );
    } catch (err) {
      if (err?.code === "ER_DUP_ENTRY") {
        throw new AppError(
          409,
          `Grievance with Complaint ID ${complaintId} already exists.`,
          "DUPLICATE_COMPLAINT_ID"
        );
      }
      throw err;
    }

    const created = await getGrievanceById(complaintId, conn);
    await conn.commit();
    return created;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function updateGrievance(complaintId, updates) {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const existing = await getGrievanceById(complaintId, conn);
    if (!existing) {
      throw new AppError(
        404,
        `Grievance ${complaintId} not found.`,
        "GRIEVANCE_NOT_FOUND"
      );
    }

    const setClauses = [];
    const params = [];

    if (Object.hasOwn(updates, "status")) {
      const statusId = updates.status
        ? await resolveOrCreateLookup(conn, {
            table: "grievance_statuses",
            idCol: "status_id",
            nameCol: "status_name",
            nameValue: updates.status,
          })
        : null;
      setClauses.push("status_id = ?");
      params.push(statusId);
    }

    if (Object.hasOwn(updates, "staffName")) {
      const staffId = updates.staffName
        ? await resolveOrCreateLookup(conn, {
            table: "staff",
            idCol: "staff_id",
            nameCol: "staff_name",
            nameValue: updates.staffName,
          })
        : null;
      setClauses.push("staff_id = ?");
      params.push(staffId);
    }

    if (Object.hasOwn(updates, "staffRemarks")) {
      setClauses.push("staff_remarks = ?");
      params.push(updates.staffRemarks);
    }

    if (setClauses.length > 0) {
      await conn.query(
        `UPDATE grievances SET ${setClauses.join(", ")} WHERE complaint_id = ?`,
        [...params, complaintId]
      );
    }

    const updated = await getGrievanceById(complaintId, conn);
    await conn.commit();
    return updated;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function deleteGrievance(complaintId) {
  const [result] = await pool.query(
    `DELETE FROM grievances WHERE complaint_id = ?`,
    [complaintId]
  );

  if (result.affectedRows === 0) {
    throw new AppError(
      404,
      `Grievance ${complaintId} not found.`,
      "GRIEVANCE_NOT_FOUND"
    );
  }

  return { complaintId };
}
