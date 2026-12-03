// Basket storage — port of server/src/store.js.
// Production (TURSO_DATABASE_URL set): persisted in a Turso table so it survives
// serverless cold starts. Local dev: in-memory Map (resets on restart).
import { createClient } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL;
const mem = new Map();

let clientPromise;
function db() {
  if (!clientPromise) {
    clientPromise = (async () => {
      const c = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
      await c.execute(
        "CREATE TABLE IF NOT EXISTS basket (user_id TEXT NOT NULL, flavour_id TEXT NOT NULL, qty INTEGER NOT NULL, PRIMARY KEY (user_id, flavour_id))"
      );
      return c;
    })();
  }
  return clientPromise;
}

const toItems = (rows) => rows.map((r) => ({ flavourId: r.flavour_id, qty: Number(r.qty) }));

export async function getBasket(uid) {
  if (!url) return mem.get(uid) ?? [];
  const r = await (await db()).execute({
    sql: "SELECT flavour_id, qty FROM basket WHERE user_id = ?",
    args: [uid],
  });
  return toItems(r.rows);
}

async function saveBasket(uid, items) {
  if (!url) {
    if (items.length) mem.set(uid, items);
    else mem.delete(uid);
    return items;
  }
  await (await db()).batch([
    { sql: "DELETE FROM basket WHERE user_id = ?", args: [uid] },
    ...items.map((i) => ({
      sql: "INSERT INTO basket (user_id, flavour_id, qty) VALUES (?, ?, ?)",
      args: [uid, i.flavourId, i.qty],
    })),
  ]);
  return items;
}

export async function addItem(uid, flavourId, qty) {
  const b = [...(await getBasket(uid))];
  const it = b.find((i) => i.flavourId === flavourId);
  if (it) it.qty += qty;
  else b.push({ flavourId, qty });
  return saveBasket(uid, b);
}

export async function removeItem(uid, flavourId) {
  return saveBasket(
    uid,
    (await getBasket(uid)).filter((i) => i.flavourId !== flavourId)
  );
}
