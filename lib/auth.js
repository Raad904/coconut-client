import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import Database from "better-sqlite3";
import { LibsqlDialect } from "@libsql/kysely-libsql";

// Production (Vercel): Turso/libsql over the network — set TURSO_DATABASE_URL + TURSO_AUTH_TOKEN.
// Until those exist, Vercel falls back to /tmp/auth.db (works, but resets on cold starts).
// Local dev: ./auth.db.
const tursoUrl = process.env.TURSO_DATABASE_URL;
const fileDb = process.env.VERCEL ? "/tmp/auth.db" : "./auth.db";

const database = tursoUrl
  ? {
      type: "sqlite",
      dialect: new LibsqlDialect({
        url: tursoUrl,
        authToken: process.env.TURSO_AUTH_TOKEN,
      }),
    }
  : new Database(fileDb);

const options = { database, emailAndPassword: { enabled: true } };

export const auth = betterAuth(options);

// Creates Better Auth tables on first use (a fresh Turso DB starts empty).
// Idempotent — runs the same plan `npx @better-auth/cli migrate` would.
let schemaReady;
export function ensureSchema() {
  if (!schemaReady) {
    schemaReady = getMigrations(options)
      .then((m) => m.runMigrations())
      .catch((err) => {
        schemaReady = undefined; // let the next request retry
        throw err;
      });
  }
  return schemaReady;
}
