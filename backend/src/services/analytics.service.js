import { pool } from "../config/db.js";

const RESOLVED_STATUS_SQL = "('Closed', 'Resolved')";
const OPEN_STATUS_SQL =
  "('Registered', 'In Progress', 'ReOpen', 'Long Term Solution')";
const TERMINAL_OTHER_SQL = "('Rejected', 'Non Relevant')";

export async function getSummaryAnalytics({ year }) {
  const whereSql = year !== null ? "WHERE g.grievance_year = ?" : "";
  const params = year !== null ? [year] : [];

  const totalsSql = `
    SELECT
      COUNT(*) AS totalComplaints,
      SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) AS closedOrResolvedCount,
      SUM(CASE WHEN gs.status_name IN ${OPEN_STATUS_SQL} THEN 1 ELSE 0 END) AS openCount,
      SUM(CASE WHEN gs.status_name IN ${TERMINAL_OTHER_SQL} THEN 1 ELSE 0 END) AS otherTerminalCount,
      SUM(CASE WHEN g.status_id IS NULL THEN 1 ELSE 0 END) AS nullStatusCount,
      ROUND(
        SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) * 100.0
        / NULLIF(COUNT(*), 0),
        2
      ) AS resolutionRatePct
    FROM grievances g
    LEFT JOIN grievance_statuses gs ON g.status_id = gs.status_id
    ${whereSql}
  `;

  const statusSql = `
    SELECT
      COALESCE(gs.status_name, 'Unspecified') AS status,
      COUNT(*) AS count,
      ROUND(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 2) AS percentage
    FROM grievances g
    LEFT JOIN grievance_statuses gs ON g.status_id = gs.status_id
    ${whereSql}
    GROUP BY COALESCE(gs.status_name, 'Unspecified')
    ORDER BY count DESC
  `;

  const yearlySql = `
    SELECT
      g.grievance_year AS year,
      COUNT(*) AS total,
      SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) AS closedOrResolved,
      SUM(CASE WHEN gs.status_name IN ${OPEN_STATUS_SQL} THEN 1 ELSE 0 END) AS open,
      ROUND(
        SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) * 100.0
        / NULLIF(COUNT(*), 0),
        2
      ) AS resolutionRatePct
    FROM grievances g
    LEFT JOIN grievance_statuses gs ON g.status_id = gs.status_id
    ${whereSql}
    GROUP BY g.grievance_year
    ORDER BY g.grievance_year ASC
  `;

  const dimensionsSql = `
    SELECT
      (SELECT COUNT(*) FROM categories)         AS totalCategories,
      (SELECT COUNT(*) FROM sub_categories)     AS totalSubCategories,
      (SELECT COUNT(*) FROM wards)              AS totalWards,
      (SELECT COUNT(*) FROM staff)              AS totalStaff,
      (SELECT COUNT(*) FROM source_files)       AS totalSourceFiles
  `;

  const [[[totals]], [statusBreakdown], [yearlyTotals], [[dimensions]]] =
    await Promise.all([
      pool.query(totalsSql, params),
      pool.query(statusSql, params),
      pool.query(yearlySql, params),
      pool.query(dimensionsSql),
    ]);

  return {
    filterYear: year,
    overview: {
      totalComplaints: Number(totals?.totalComplaints ?? 0),
      closedOrResolvedCount: Number(totals?.closedOrResolvedCount ?? 0),
      openCount: Number(totals?.openCount ?? 0),
      otherTerminalCount: Number(totals?.otherTerminalCount ?? 0),
      nullStatusCount: Number(totals?.nullStatusCount ?? 0),
      resolutionRatePct: Number(totals?.resolutionRatePct ?? 0),
    },
    dimensions: {
      totalCategories: Number(dimensions?.totalCategories ?? 0),
      totalSubCategories: Number(dimensions?.totalSubCategories ?? 0),
      totalWards: Number(dimensions?.totalWards ?? 0),
      totalStaff: Number(dimensions?.totalStaff ?? 0),
      totalSourceFiles: Number(dimensions?.totalSourceFiles ?? 0),
    },
    statusBreakdown: statusBreakdown.map((row) => ({
      status: row.status,
      count: Number(row.count),
      percentage: Number(row.percentage ?? 0),
    })),
    yearlyTotals: yearlyTotals.map((row) => ({
      year: Number(row.year),
      total: Number(row.total),
      closedOrResolved: Number(row.closedOrResolved),
      open: Number(row.open),
      resolutionRatePct: Number(row.resolutionRatePct ?? 0),
    })),
  };
}

export async function getByCategoryAnalytics({ year }) {
  const whereSql = year !== null ? "WHERE g.grievance_year = ?" : "";
  const params = year !== null ? [year] : [];

  const categorySql = `
    SELECT
      c.category_id   AS categoryId,
      c.category_name AS category,
      COUNT(*)        AS count,
      SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) AS resolvedCount,
      ROUND(
        SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) * 100.0
        / NULLIF(COUNT(*), 0),
        2
      ) AS resolutionRatePct,
      ROUND(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 2) AS percentage
    FROM grievances g
    INNER JOIN sub_categories sc ON g.sub_category_id = sc.sub_category_id
    INNER JOIN categories c      ON sc.category_id    = c.category_id
    LEFT JOIN  grievance_statuses gs ON g.status_id   = gs.status_id
    ${whereSql}
    GROUP BY c.category_id, c.category_name
    ORDER BY count DESC, c.category_name ASC
  `;

  const subCategorySql = `
    SELECT
      sc.sub_category_id   AS subCategoryId,
      c.category_name      AS category,
      sc.sub_category_name AS subCategory,
      COUNT(*)             AS count,
      SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) AS resolvedCount,
      ROUND(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 2) AS percentage
    FROM grievances g
    INNER JOIN sub_categories sc ON g.sub_category_id = sc.sub_category_id
    INNER JOIN categories c      ON sc.category_id    = c.category_id
    LEFT JOIN  grievance_statuses gs ON g.status_id   = gs.status_id
    ${whereSql}
    GROUP BY sc.sub_category_id, c.category_name, sc.sub_category_name
    ORDER BY count DESC, c.category_name ASC, sc.sub_category_name ASC
  `;

  const [[categories], [subCategories]] = await Promise.all([
    pool.query(categorySql, params),
    pool.query(subCategorySql, params),
  ]);

  return {
    filterYear: year,
    categories: categories.map((r) => ({
      categoryId: Number(r.categoryId),
      category: r.category,
      count: Number(r.count),
      resolvedCount: Number(r.resolvedCount),
      resolutionRatePct: Number(r.resolutionRatePct ?? 0),
      percentage: Number(r.percentage ?? 0),
    })),
    subCategories: subCategories.map((r) => ({
      subCategoryId: Number(r.subCategoryId),
      category: r.category,
      subCategory: r.subCategory,
      count: Number(r.count),
      resolvedCount: Number(r.resolvedCount),
      percentage: Number(r.percentage ?? 0),
    })),
  };
}

export async function getByWardAnalytics({ year, limit }) {
  const whereSql = year !== null ? "WHERE g.grievance_year = ?" : "";
  const params = year !== null ? [year, limit] : [limit];

  const sql = `
    SELECT
      w.ward_id   AS wardId,
      w.ward_name AS wardName,
      COUNT(*)    AS total,
      SUM(CASE WHEN gs.status_name = 'Closed'             THEN 1 ELSE 0 END) AS closedCount,
      SUM(CASE WHEN gs.status_name = 'Resolved'           THEN 1 ELSE 0 END) AS resolvedCount,
      SUM(CASE WHEN gs.status_name = 'In Progress'        THEN 1 ELSE 0 END) AS inProgressCount,
      SUM(CASE WHEN gs.status_name = 'Registered'         THEN 1 ELSE 0 END) AS registeredCount,
      SUM(CASE WHEN gs.status_name = 'ReOpen'             THEN 1 ELSE 0 END) AS reopenCount,
      SUM(CASE WHEN gs.status_name = 'Long Term Solution' THEN 1 ELSE 0 END) AS longTermCount,
      SUM(CASE WHEN gs.status_name = 'Rejected'           THEN 1 ELSE 0 END) AS rejectedCount,
      SUM(CASE WHEN gs.status_name = 'Non Relevant'       THEN 1 ELSE 0 END) AS nonRelevantCount,
      SUM(CASE WHEN g.status_id IS NULL                   THEN 1 ELSE 0 END) AS nullStatusCount,
      ROUND(
        SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) * 100.0
        / NULLIF(COUNT(*), 0),
        2
      ) AS resolutionRatePct
    FROM grievances g
    INNER JOIN wards w ON g.ward_id = w.ward_id
    LEFT JOIN  grievance_statuses gs ON g.status_id = gs.status_id
    ${whereSql}
    GROUP BY w.ward_id, w.ward_name
    ORDER BY total DESC, w.ward_name ASC
    LIMIT ?
  `;

  const [rows] = await pool.query(sql, params);

  return {
    filterYear: year,
    limit,
    wards: rows.map((r) => ({
      wardId: Number(r.wardId),
      wardName: r.wardName,
      total: Number(r.total),
      closedCount: Number(r.closedCount),
      resolvedCount: Number(r.resolvedCount),
      inProgressCount: Number(r.inProgressCount),
      registeredCount: Number(r.registeredCount),
      reopenCount: Number(r.reopenCount),
      longTermCount: Number(r.longTermCount),
      rejectedCount: Number(r.rejectedCount),
      nonRelevantCount: Number(r.nonRelevantCount),
      nullStatusCount: Number(r.nullStatusCount),
      resolutionRatePct: Number(r.resolutionRatePct ?? 0),
    })),
  };
}

export async function getTrendsAnalytics({ year, granularity }) {
  const whereSql = year !== null ? "WHERE g.grievance_year = ?" : "";
  const params = year !== null ? [year] : [];

  const yearlySql = `
    SELECT
      g.grievance_year AS year,
      COUNT(*) AS total,
      SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) AS closedOrResolved,
      SUM(CASE WHEN gs.status_name IN ${OPEN_STATUS_SQL} THEN 1 ELSE 0 END) AS open,
      ROUND(
        SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) * 100.0
        / NULLIF(COUNT(*), 0),
        2
      ) AS resolutionRatePct
    FROM grievances g
    LEFT JOIN grievance_statuses gs ON g.status_id = gs.status_id
    ${whereSql}
    GROUP BY g.grievance_year
    ORDER BY g.grievance_year ASC
  `;

  const monthlySql = `
    SELECT
      g.grievance_year AS year,
      MONTH(g.grievance_date) AS month,
      DATE_FORMAT(g.grievance_date, '%Y-%m') AS period,
      COUNT(*) AS total,
      SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) AS closedOrResolved,
      SUM(CASE WHEN gs.status_name IN ${OPEN_STATUS_SQL} THEN 1 ELSE 0 END) AS open
    FROM grievances g
    LEFT JOIN grievance_statuses gs ON g.status_id = gs.status_id
    ${whereSql}
    GROUP BY g.grievance_year, MONTH(g.grievance_date), DATE_FORMAT(g.grievance_date, '%Y-%m')
    ORDER BY g.grievance_year ASC, month ASC
  `;

  const [yearlyRows, monthlyRows] = await Promise.all([
    granularity === "monthly" ? Promise.resolve([[]]) : pool.query(yearlySql, params),
    granularity === "yearly" ? Promise.resolve([[]]) : pool.query(monthlySql, params),
  ]);

  return {
    filterYear: year,
    granularity,
    yearly: yearlyRows[0].map((r) => ({
      year: Number(r.year),
      total: Number(r.total),
      closedOrResolved: Number(r.closedOrResolved),
      open: Number(r.open),
      resolutionRatePct: Number(r.resolutionRatePct ?? 0),
    })),
    monthly: monthlyRows[0].map((r) => ({
      year: Number(r.year),
      month: Number(r.month),
      period: r.period,
      total: Number(r.total),
      closedOrResolved: Number(r.closedOrResolved),
      open: Number(r.open),
    })),
  };
}

export async function getStaffPerformanceAnalytics({
  year,
  limit,
  minComplaints,
}) {
  const whereSql = year !== null ? "WHERE g.grievance_year = ?" : "";
  const staffParams = year !== null ? [year, minComplaints, limit] : [minComplaints, limit];
  const unassignedParams = year !== null ? [year] : [];

  const staffSql = `
    SELECT
      st.staff_id   AS staffId,
      st.staff_name AS staffName,
      COUNT(*)      AS totalHandled,
      SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) AS closedOrResolvedCount,
      SUM(CASE WHEN gs.status_name IN ${OPEN_STATUS_SQL} THEN 1 ELSE 0 END) AS openCount,
      COUNT(DISTINCT g.ward_id) AS wardsCovered,
      ROUND(
        SUM(CASE WHEN gs.status_name IN ${RESOLVED_STATUS_SQL} THEN 1 ELSE 0 END) * 100.0
        / NULLIF(COUNT(*), 0),
        2
      ) AS closureRatePct
    FROM grievances g
    INNER JOIN staff st ON g.staff_id = st.staff_id
    LEFT JOIN  grievance_statuses gs ON g.status_id = gs.status_id
    ${whereSql}
    GROUP BY st.staff_id, st.staff_name
    HAVING COUNT(*) >= ?
    ORDER BY totalHandled DESC, closureRatePct DESC, st.staff_name ASC
    LIMIT ?
  `;

  const unassignedSql = `
    SELECT COUNT(*) AS unassignedCount
    FROM grievances g
    ${year !== null ? "WHERE g.grievance_year = ? AND g.staff_id IS NULL" : "WHERE g.staff_id IS NULL"}
  `;

  const [[staffRows], [[unassignedRow]]] = await Promise.all([
    pool.query(staffSql, staffParams),
    pool.query(unassignedSql, unassignedParams),
  ]);

  return {
    filterYear: year,
    limit,
    minComplaints,
    unassignedComplaints: Number(unassignedRow?.unassignedCount ?? 0),
    staff: staffRows.map((r) => ({
      staffId: Number(r.staffId),
      staffName: r.staffName,
      totalHandled: Number(r.totalHandled),
      closedOrResolvedCount: Number(r.closedOrResolvedCount),
      openCount: Number(r.openCount),
      wardsCovered: Number(r.wardsCovered),
      closureRatePct: Number(r.closureRatePct ?? 0),
    })),
  };
}
