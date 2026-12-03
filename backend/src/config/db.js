import mysql from "mysql2/promise";
import { env } from "./env.js";

/**
 * Shared MySQL connection pool configured via `backend/.env`.
 */
export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  waitForConnections: true,
  connectionLimit: env.db.connectionLimit,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

/**
 * Verifies MySQL reachability by acquiring a pooled connection, executing
 * `ping()` and `SELECT 1`, and returning latency/diagnostic status.
 */
export async function testConnection() {
  const startedAt = performance.now();
  let connection;

  try {
    connection = await pool.getConnection();
    await connection.ping();
    await connection.query("SELECT 1 AS ok");

    return {
      connected: true,
      latencyMs: Math.round(performance.now() - startedAt),
      error: null,
    };
  } catch (err) {
    return {
      connected: false,
      latencyMs: Math.round(performance.now() - startedAt),
      error: err instanceof Error ? err.message : "Unknown database error",
    };
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

/**
 * Gracefully drains all pooled MySQL connections on process shutdown.
 */
export async function closePool() {
  await pool.end();
}
