import * as SQLite from "expo-sqlite";

const ENTITY_CACHE_DB = "entity-cache.db";
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function stableSerialize(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map((item) => stableSerialize(item)).join(",")}]`;
  }

  const entries = Object.entries(value as Record<string, unknown>).sort(
    ([a], [b]) => a.localeCompare(b),
  );
  return `{${entries
    .map(([key, itemValue]) => `${JSON.stringify(key)}:${stableSerialize(itemValue)}`)
    .join(",")}}`;
}

export function serializeCacheParams(params: unknown): string {
  if (params === undefined) {
    return "__none__";
  }

  return stableSerialize(params);
}

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(ENTITY_CACHE_DB).then(async (db) => {
      await db.execAsync("PRAGMA journal_mode = WAL;");
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS entity_cache (
          cacheKey TEXT PRIMARY KEY,
          payload TEXT NOT NULL,
          updatedAt TEXT NOT NULL
        );
      `);
      await db.execAsync(
        "CREATE INDEX IF NOT EXISTS idx_entity_cache_updated_at ON entity_cache(updatedAt);",
      );
      return db;
    });
  }

  return dbPromise;
}

export async function initializeEntityCache(): Promise<void> {
  await getDb();
}

export async function setEntityCache<T>(cacheKey: string, data: T): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `
      INSERT INTO entity_cache (cacheKey, payload, updatedAt)
      VALUES (?, ?, ?)
      ON CONFLICT(cacheKey) DO UPDATE SET
        payload = excluded.payload,
        updatedAt = excluded.updatedAt;
    `,
    cacheKey,
    JSON.stringify(data),
    new Date().toISOString(),
  );
}

export async function getEntityCache<T>(cacheKey: string): Promise<T | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ payload: string }>(
    "SELECT payload FROM entity_cache WHERE cacheKey = ?;",
    cacheKey,
  );

  if (!row?.payload) {
    return null;
  }

  try {
    return JSON.parse(row.payload) as T;
  } catch {
    return null;
  }
}