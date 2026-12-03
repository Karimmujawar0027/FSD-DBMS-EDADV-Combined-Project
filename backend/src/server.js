import { app } from "./app.js";
import { closePool, testConnection } from "./config/db.js";
import { env } from "./config/env.js";

let server;

async function startServer() {
  const dbCheck = await testConnection();

  if (dbCheck.connected) {
    console.log(
      `[DB] MySQL connected (${env.db.host}:${env.db.port}/${env.db.database}) in ${dbCheck.latencyMs}ms`
    );
  } else {
    console.warn(
      `[DB] MySQL connection check failed (${env.db.host}:${env.db.port}/${env.db.database}): ${dbCheck.error}`
    );
    console.warn(
      "[DB] Server will still start; GET /api/health will report 'degraded' until MySQL is reachable."
    );
  }

  server = app.listen(env.port, () => {
    console.log(
      `[SERVER] CivicCare backend listening on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });
}

async function shutdown(signal) {
  console.log(`\n[SERVER] Received ${signal}. Shutting down gracefully...`);

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  try {
    await closePool();
    console.log("[DB] MySQL pool closed.");
  } catch (err) {
    console.error("[DB] Error closing MySQL pool:", err);
  }

  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer().catch((err) => {
  console.error("[SERVER] Fatal startup error:", err);
  process.exit(1);
});
