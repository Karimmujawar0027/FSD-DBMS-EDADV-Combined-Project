#!/usr/bin/env node
/**
 * CivicCare / SC2110 DBMS — Phase 6 Data Extraction & Cleaning Pipeline
 *
 * Streams `Merged_Dataset_2020-2025_100k.csv` (100,000 rows, 11 columns),
 * deduplicates normalized lookup tables (`categories`, `sub_categories`, `wards`,
 * `staff`, `grievance_statuses`, `source_files`), cleans/escapes values, and
 * emits batched MySQL `INSERT` statements into `backend/sql/data.sql`.
 *
 * Usage:
 *   node scripts/generate_data_sql.js --input ../Dataset/Merged_Dataset_2020-2025_100k.csv
 *   node scripts/generate_data_sql.js --input /path/to/Merged_Dataset_2020-2025_100k.csv --batch-size 500
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, "..");

const ALLOWED_STATUSES = new Set([
  "Closed",
  "In Progress",
  "Long Term Solution",
  "Non Relevant",
  "ReOpen",
  "Registered",
  "Rejected",
  "Resolved",
]);

const EXPECTED_HEADERS = [
  "Complaint ID",
  "Category",
  "Sub Category",
  "Grievance Date",
  "Ward Name",
  "Grievance Status",
  "Staff Remarks",
  "Staff Name",
  "Year",
  "Source File",
  "Source Row ID",
];

// -----------------------------------------------------------------------------
// CLI Argument Parsing
// -----------------------------------------------------------------------------
function parseArgs(argv) {
  const args = {
    input: null,
    output: path.join(BACKEND_ROOT, "sql", "data.sql"),
    batchSize: 500,
    defaultNullStatus: null,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if ((token === "--input" || token === "-i") && argv[i + 1]) {
      args.input = path.resolve(process.cwd(), argv[++i]);
    } else if ((token === "--output" || token === "-o") && argv[i + 1]) {
      args.output = path.resolve(process.cwd(), argv[++i]);
    } else if ((token === "--batch-size" || token === "-b") && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed > 0 && parsed <= 5000) {
        args.batchSize = parsed;
      }
    } else if (token === "--default-null-status" && argv[i + 1]) {
      args.defaultNullStatus = argv[++i];
    } else if (!token.startsWith("-") && !args.input) {
      args.input = path.resolve(process.cwd(), token);
    }
  }

  if (!args.input) {
    const candidates = [
      path.resolve(BACKEND_ROOT, "Merged_Dataset_2020-2025_100k.csv"),
      path.resolve(BACKEND_ROOT, "data", "Merged_Dataset_2020-2025_100k.csv"),
      path.resolve(BACKEND_ROOT, "..", "Merged_Dataset_2020-2025_100k.csv"),
      path.resolve(BACKEND_ROOT, "..", "Dataset", "Merged_Dataset_2020-2025_100k.csv"),
    ];
    args.input = candidates.find((candidate) => fs.existsSync(candidate)) ?? null;
  }

  return args;
}

// -----------------------------------------------------------------------------
// Streaming RFC-4180 CSV Parser (handles embedded quotes, commas, & newlines)
// -----------------------------------------------------------------------------
async function* parseCsvRows(filePath) {
  const stream = fs.createReadStream(filePath, {
    encoding: "utf8",
    highWaterMark: 256 * 1024,
  });

  let row = [];
  let field = "";
  let inQuotes = false;
  let justClosedQuote = false;
  let isFirstChar = true;

  for await (const chunk of stream) {
    for (let i = 0; i < chunk.length; i += 1) {
      const ch = chunk[i];

      if (isFirstChar) {
        isFirstChar = false;
        if (ch === "\uFEFF") {
          continue; // Strip UTF-8 BOM
        }
      }

      if (inQuotes) {
        if (ch === '"') {
          justClosedQuote = true;
          inQuotes = false;
        } else {
          field += ch;
        }
        continue;
      }

      if (justClosedQuote) {
        justClosedQuote = false;
        if (ch === '"') {
          // Escaped quote ("") inside quoted field
          field += '"';
          inQuotes = true;
          continue;
        }
      }

      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\r") {
        // Ignore CR; LF will finalize row
      } else if (ch === "\n") {
        row.push(field);
        field = "";
        if (row.length > 1 || row[0] !== "") {
          yield row;
        }
        row = [];
      } else {
        field += ch;
      }
    }
  }

  if (inQuotes) {
    throw new Error("Malformed CSV: unexpected EOF inside quoted field.");
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0] !== "") {
      yield row;
    }
  }
}

// -----------------------------------------------------------------------------
// Value Cleaning & MySQL Literal Escaping Helpers
// -----------------------------------------------------------------------------
function cleanNullableText(value) {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  if (
    trimmed === "" ||
    trimmed.toLowerCase() === "null" ||
    trimmed.toLowerCase() === "nan"
  ) {
    return null;
  }
  return trimmed;
}

function cleanRequiredText(value, fieldName, lineNumber) {
  const cleaned = cleanNullableText(value);
  if (!cleaned) {
    throw new Error(`Missing required '${fieldName}' at CSV row ${lineNumber}.`);
  }
  return cleaned;
}

/**
 * Formats timestamps like `2025-02-15 01:50:00.000000000` or ISO strings into
 * MySQL `DATETIME` (`YYYY-MM-DD HH:MM:SS`).
 */
function formatMysqlDatetime(rawValue, lineNumber) {
  const trimmed = cleanRequiredText(rawValue, "Grievance Date", lineNumber);

  // Match `YYYY-MM-DD[ T]HH:MM:SS[.fractional]`
  const fullMatch = trimmed.match(
    /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})(?:\.\d+)?(?:Z)?$/
  );
  if (fullMatch) {
    return `${fullMatch[1]} ${fullMatch[2]}`;
  }

  // Match date-only `YYYY-MM-DD`
  const dateOnlyMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})$/);
  if (dateOnlyMatch) {
    return `${dateOnlyMatch[1]} 00:00:00`;
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 19).replace("T", " ");
  }

  throw new Error(
    `Unrecognized Grievance Date '${trimmed}' at CSV row ${lineNumber}.`
  );
}

/**
 * Escapes a JS string as a MySQL single-quoted string literal.
 */
function sqlString(value) {
  if (value === null || value === undefined) {
    return "NULL";
  }
  const escaped = String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\u0000/g, "\\0")
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"')
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n")
    .replace(/\t/g, "\\t")
    .replace(/\x1a/g, "\\Z");
  return `'${escaped}'`;
}

function extractDatasetYear(fileName, fallbackYear) {
  const match = fileName.match(/\b(202[0-6])\b/);
  if (match) {
    return Number.parseInt(match[1], 10);
  }
  return fallbackYear;
}

function writeBatchedInserts(writeStream, tableName, columns, rows, batchSize) {
  if (rows.length === 0) return;
  const colList = columns.join(", ");

  for (let i = 0; i < rows.length; i += batchSize) {
    const chunk = rows.slice(i, i + batchSize);
    writeStream.write(`INSERT INTO ${tableName} (${colList}) VALUES\n`);
    writeStream.write(
      chunk.map((tuple) => `  (${tuple.join(", ")})`).join(",\n")
    );
    writeStream.write(";\n\n");
  }
}

// -----------------------------------------------------------------------------
// Main Two-Pass Pipeline:
//   Pass 1: Deduplicate lookup tables & validate all 100k rows
//   Pass 2: Write parent INSERTs first, then batched grievance INSERTs
// -----------------------------------------------------------------------------
async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!args.input || !fs.existsSync(args.input)) {
    console.error(
      "Error: Input CSV file not found.\n" +
        "Pass the path explicitly:\n" +
        "  node scripts/generate_data_sql.js --input <path/to/Merged_Dataset_2020-2025_100k.csv>"
    );
    process.exitCode = 1;
    return;
  }

  if (args.defaultNullStatus && !ALLOWED_STATUSES.has(args.defaultNullStatus)) {
    throw new Error(
      `Invalid --default-null-status '${args.defaultNullStatus}'. Allowed: ${[...ALLOWED_STATUSES].join(", ")}`
    );
  }

  console.log(`[1/2] Profiling & deduplicating CSV: ${args.input}`);

  const categories = new Map(); // categoryName -> categoryId
  const subCategories = new Map(); // `${catId}\u0000${subName}` -> { id, categoryId, name }
  const wards = new Map(); // wardName -> wardId
  const staff = new Map(); // staffName -> staffId
  const statuses = new Map(); // statusName -> statusId
  const sourceFiles = new Map(); // fileName -> { id, datasetYear }

  const getOrInsert = (map, key) => {
    if (map.has(key)) return map.get(key);
    const id = map.size + 1;
    map.set(key, id);
    return id;
  };

  let headerIndex = null;
  let totalRows = 0;
  let nullStaffCount = 0;
  let nullStatusCount = 0;
  let nullRemarksCount = 0;

  // Pass 1: Build deterministic lookup maps and validate headers/domains
  for await (const rawRow of parseCsvRows(args.input)) {
    if (!headerIndex) {
      headerIndex = new Map();
      rawRow.forEach((col, idx) => headerIndex.set(col.trim(), idx));

      for (const expected of EXPECTED_HEADERS) {
        if (!headerIndex.has(expected)) {
          throw new Error(`Missing expected CSV column '${expected}'.`);
        }
      }
      continue;
    }

    totalRows += 1;
    const get = (name) => rawRow[headerIndex.get(name)] ?? "";

    const categoryName = cleanRequiredText(get("Category"), "Category", totalRows);
    const subCategoryName = cleanRequiredText(
      get("Sub Category"),
      "Sub Category",
      totalRows
    );
    const wardName = cleanRequiredText(get("Ward Name"), "Ward Name", totalRows);
    const sourceFileName = cleanRequiredText(
      get("Source File"),
      "Source File",
      totalRows
    );
    const rawYear = Number.parseInt(get("Year").trim(), 10);
    if (!Number.isFinite(rawYear) || rawYear < 2020 || rawYear > 2026) {
      throw new Error(`Invalid Year '${get("Year")}' at CSV row ${totalRows}.`);
    }

    const categoryId = getOrInsert(categories, categoryName);

    // Composite key (categoryId, subCategoryName) resolves Encroachment/Potholes/Others
    const subKey = `${categoryId}\u0000${subCategoryName}`;
    if (!subCategories.has(subKey)) {
      subCategories.set(subKey, {
        id: subCategories.size + 1,
        categoryId,
        name: subCategoryName,
      });
    }

    getOrInsert(wards, wardName);

    const staffName = cleanNullableText(get("Staff Name"));
    if (staffName) {
      getOrInsert(staff, staffName);
    } else {
      nullStaffCount += 1;
    }

    const rawStatus = cleanNullableText(get("Grievance Status"));
    const resolvedStatus = rawStatus ?? args.defaultNullStatus;
    if (resolvedStatus) {
      if (!ALLOWED_STATUSES.has(resolvedStatus)) {
        throw new Error(
          `Unexpected Grievance Status '${resolvedStatus}' at CSV row ${totalRows}.`
        );
      }
      getOrInsert(statuses, resolvedStatus);
    } else {
      nullStatusCount += 1;
    }

    if (!cleanNullableText(get("Staff Remarks"))) {
      nullRemarksCount += 1;
    }

    if (!sourceFiles.has(sourceFileName)) {
      sourceFiles.set(sourceFileName, {
        id: sourceFiles.size + 1,
        datasetYear: extractDatasetYear(sourceFileName, rawYear),
      });
    }
  }

  console.log(
    `      Rows: ${totalRows} | Categories: ${categories.size} | SubCategories: ${subCategories.size} | Wards: ${wards.size} | Staff: ${staff.size} | Statuses: ${statuses.size} | Files: ${sourceFiles.size}`
  );
  console.log(
    `      Nulls preserved -> staff_id: ${nullStaffCount}, status_id: ${nullStatusCount}, staff_remarks: ${nullRemarksCount}`
  );

  // Pass 2: Emit `backend/sql/data.sql` in FK-safe order
  fs.mkdirSync(path.dirname(args.output), { recursive: true });
  const out = fs.createWriteStream(args.output, { encoding: "utf8" });

  const writeAsync = (chunk) =>
    new Promise((resolve, reject) => {
      if (!out.write(chunk)) {
        out.once("drain", resolve);
        out.once("error", reject);
      } else {
        resolve();
      }
    });

  await writeAsync(
    `-- =============================================================================\n` +
      `-- CivicCare / SC2110 DBMS — Phase 6 Generated Data Load Script\n` +
      `-- Source CSV : ${path.basename(args.input)}\n` +
      `-- Rows       : ${totalRows} grievances (batch size = ${args.batchSize})\n` +
      `-- Generated  : ${new Date().toISOString()}\n` +
      `-- =============================================================================\n\n` +
      `USE civiccare_db;\n\n` +
      `SET autocommit = 0;\n` +
      `START TRANSACTION;\n\n`
  );

  // Parent tables first (foreign keys remain enabled throughout)
  writeBatchedInserts(
    out,
    "categories",
    ["category_id", "category_name"],
    [...categories.entries()].map(([name, id]) => [id, sqlString(name)]),
    args.batchSize
  );

  writeBatchedInserts(
    out,
    "sub_categories",
    ["sub_category_id", "category_id", "sub_category_name"],
    [...subCategories.values()].map((sc) => [
      sc.id,
      sc.categoryId,
      sqlString(sc.name),
    ]),
    args.batchSize
  );

  writeBatchedInserts(
    out,
    "wards",
    ["ward_id", "ward_name"],
    [...wards.entries()].map(([name, id]) => [id, sqlString(name)]),
    args.batchSize
  );

  writeBatchedInserts(
    out,
    "staff",
    ["staff_id", "staff_name"],
    [...staff.entries()].map(([name, id]) => [id, sqlString(name)]),
    args.batchSize
  );

  writeBatchedInserts(
    out,
    "grievance_statuses",
    ["status_id", "status_name"],
    [...statuses.entries()].map(([name, id]) => [id, sqlString(name)]),
    args.batchSize
  );

  writeBatchedInserts(
    out,
    "source_files",
    ["source_file_id", "file_name", "dataset_year"],
    [...sourceFiles.entries()].map(([name, info]) => [
      info.id,
      sqlString(name),
      info.datasetYear,
    ]),
    args.batchSize
  );

  // Stream Pass 2 over CSV and write grievance batches directly to disk
  console.log(`[2/2] Writing batched grievance INSERTs to ${args.output}...`);
  let isHeader = true;
  let batch = [];
  let rowNumber = 0;

  const flushGrievanceBatch = async () => {
    if (batch.length === 0) return;
    const sql =
      `INSERT INTO grievances (complaint_id, source_file_id, source_row_id, sub_category_id, ward_id, staff_id, status_id, grievance_date, staff_remarks) VALUES\n` +
      batch.map((tuple) => `  (${tuple.join(", ")})`).join(",\n") +
      ";\n\n";
    batch = [];
    await writeAsync(sql);
  };

  for await (const rawRow of parseCsvRows(args.input)) {
    if (isHeader) {
      isHeader = false;
      continue;
    }

    rowNumber += 1;
    const get = (name) => rawRow[headerIndex.get(name)] ?? "";

    const complaintId = Number.parseInt(
      cleanRequiredText(get("Complaint ID"), "Complaint ID", rowNumber),
      10
    );
    const sourceRowId = Number.parseInt(
      cleanRequiredText(get("Source Row ID"), "Source Row ID", rowNumber),
      10
    );
    if (!Number.isSafeInteger(complaintId) || complaintId <= 0) {
      throw new Error(
        `Invalid Complaint ID '${get("Complaint ID")}' at CSV row ${rowNumber}.`
      );
    }
    if (!Number.isSafeInteger(sourceRowId) || sourceRowId < 0) {
      throw new Error(
        `Invalid Source Row ID '${get("Source Row ID")}' at CSV row ${rowNumber}.`
      );
    }

    const categoryName = cleanRequiredText(get("Category"), "Category", rowNumber);
    const subCategoryName = cleanRequiredText(
      get("Sub Category"),
      "Sub Category",
      rowNumber
    );
    const wardName = cleanRequiredText(get("Ward Name"), "Ward Name", rowNumber);
    const sourceFileName = cleanRequiredText(
      get("Source File"),
      "Source File",
      rowNumber
    );

    const categoryId = categories.get(categoryName);
    const subCategoryId = subCategories.get(`${categoryId}\u0000${subCategoryName}`).id;
    const wardId = wards.get(wardName);
    const sourceFileId = sourceFiles.get(sourceFileName).id;

    const staffName = cleanNullableText(get("Staff Name"));
    const staffId = staffName ? staff.get(staffName) : "NULL";

    const rawStatus = cleanNullableText(get("Grievance Status"));
    const resolvedStatus = rawStatus ?? args.defaultNullStatus;
    const statusId = resolvedStatus ? statuses.get(resolvedStatus) : "NULL";

    const grievanceDate = formatMysqlDatetime(get("Grievance Date"), rowNumber);
    const staffRemarks = cleanNullableText(get("Staff Remarks"));

    batch.push([
      complaintId,
      sourceFileId,
      sourceRowId,
      subCategoryId,
      wardId,
      staffId,
      statusId,
      sqlString(grievanceDate),
      sqlString(staffRemarks),
    ]);

    if (batch.length >= args.batchSize) {
      await flushGrievanceBatch();
    }
  }

  await flushGrievanceBatch();

  await writeAsync("COMMIT;\nSET autocommit = 1;\n");
  await new Promise((resolve, reject) => {
    out.on("finish", resolve);
    out.on("error", reject);
    out.end();
  });

  console.log(`Done! Wrote SQL load script to ${args.output}`);
}

main().catch((err) => {
  console.error("Failed to generate data.sql:", err);
  process.exitCode = 1;
});
