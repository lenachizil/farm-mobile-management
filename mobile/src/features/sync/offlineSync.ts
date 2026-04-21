import { API_BASE_URL } from "../../constants/config";
import { getAccessToken } from "../auth/authStorage";
import * as SQLite from "expo-sqlite";

export type OfflineOperationType =
  | "animal_log_create"
  | "animal_production_create"
  | "resource_movement_create"
  | "crop_log_create"
  | "harvest_entry_create";

type QueueStatus = "pending" | "syncing" | "failed";

type QueueRow = {
  id: number;
  operationType: OfflineOperationType;
  endpoint: string;
  method: string;
  payload: string;
  clientOperationId: string;
  status: QueueStatus;
};

export type EnqueueOfflineOperationInput = {
  operationType: OfflineOperationType;
  endpoint: string;
  method: "POST";
  payload: Record<string, unknown>;
  clientOperationId: string;
};

export type QueueSyncResult = {
  processed: number;
  synced: number;
  failed: number;
  pendingCount: number;
  syncedOperationTypes: OfflineOperationType[];
};

const DB_NAME = "offline-sync.db";
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let syncInProgress = false;

function randomHexByte(): string {
  return Math.floor(Math.random() * 256)
    .toString(16)
    .padStart(2, "0");
}

function fallbackUuid(): string {
  const bytes = Array.from({ length: 16 }, () => Number.parseInt(randomHexByte(), 16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function createClientOperationId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }

  return fallbackUuid();
}

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME).then(async (db) => {
      await db.execAsync("PRAGMA journal_mode = WAL;");
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS offline_queue (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          operationType TEXT NOT NULL,
          endpoint TEXT NOT NULL,
          method TEXT NOT NULL,
          payload TEXT NOT NULL,
          clientOperationId TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          lastError TEXT,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL
        );
      `);
      await db.execAsync(
        "CREATE INDEX IF NOT EXISTS idx_offline_queue_status_created_at ON offline_queue(status, createdAt);",
      );
      await db.execAsync(
        "CREATE UNIQUE INDEX IF NOT EXISTS idx_offline_queue_operation_id ON offline_queue(clientOperationId);",
      );
      return db;
    });
  }

  return dbPromise;
}

export async function initializeOfflineSync(): Promise<void> {
  await getDb();
}

export async function enqueueOfflineOperation(
  input: EnqueueOfflineOperationInput,
): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();

  await db.runAsync(
    `
      INSERT OR IGNORE INTO offline_queue (
        operationType,
        endpoint,
        method,
        payload,
        clientOperationId,
        status,
        createdAt,
        updatedAt
      ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?);
    `,
    input.operationType,
    input.endpoint,
    input.method,
    JSON.stringify(input.payload),
    input.clientOperationId,
    now,
    now,
  );
}

export async function getPendingOperationCount(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM offline_queue WHERE status IN ('pending', 'failed', 'syncing');",
  );
  return row?.count ?? 0;
}

async function markAsFailed(db: SQLite.SQLiteDatabase, id: number, message: string): Promise<void> {
  await db.runAsync(
    "UPDATE offline_queue SET status = 'failed', lastError = ?, updatedAt = ? WHERE id = ?;",
    message.slice(0, 400),
    new Date().toISOString(),
    id,
  );
}

async function performAuthorizedRequest(
  endpoint: string,
  method: string,
  payload: Record<string, unknown>,
): Promise<Response> {
  const token = await getAccessToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: JSON.stringify(payload),
  });
}

async function readQueueBatch(limit: number): Promise<QueueRow[]> {
  const db = await getDb();
  return await db.getAllAsync<QueueRow>(
    `
      SELECT id, operationType, endpoint, method, payload, clientOperationId, status
      FROM offline_queue
      WHERE status IN ('pending', 'failed', 'syncing')
      ORDER BY id ASC
      LIMIT ?;
    `,
    limit,
  );
}

export function isLikelyNetworkError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const maybe = error as {
    status?: string | number;
    error?: string;
    message?: string;
  };

  if (
    maybe.status === "FETCH_ERROR" ||
    maybe.status === "TIMEOUT_ERROR" ||
    maybe.status === "PARSING_ERROR" ||
    maybe.status === 0
  ) {
    return true;
  }

  const text = `${maybe.error ?? ""} ${maybe.message ?? ""}`.toLowerCase();
  return (
    text.includes("network") ||
    text.includes("fetch") ||
    text.includes("timeout") ||
    text.includes("internet")
  );
}

export async function syncQueuedOperations(limit = 50): Promise<QueueSyncResult> {
  if (syncInProgress) {
    const pendingCount = await getPendingOperationCount();
    return { processed: 0, synced: 0, failed: 0, pendingCount, syncedOperationTypes: [] };
  }

  syncInProgress = true;

  try {
    const db = await getDb();
    await db.runAsync(
      "UPDATE offline_queue SET status = 'pending', updatedAt = ? WHERE status = 'syncing';",
      new Date().toISOString(),
    );

    const operations = await readQueueBatch(limit);
    let processed = 0;
    let synced = 0;
    let failed = 0;
    const syncedTypes = new Set<OfflineOperationType>();

    for (const operation of operations) {
      processed += 1;
      await db.runAsync(
        "UPDATE offline_queue SET status = 'syncing', updatedAt = ? WHERE id = ?;",
        new Date().toISOString(),
        operation.id,
      );

      try {
        const payload = JSON.parse(operation.payload) as Record<string, unknown>;
        const response = await performAuthorizedRequest(
          operation.endpoint,
          operation.method,
          payload,
        );

        if (response.ok) {
          await db.runAsync("DELETE FROM offline_queue WHERE id = ?;", operation.id);
          synced += 1;
          syncedTypes.add(operation.operationType);
          continue;
        }

        const body = await response.text();
        const detail = body ? body.slice(0, 200) : "No details";
        await markAsFailed(
          db,
          operation.id,
          `HTTP ${response.status}: ${detail}`,
        );
        failed += 1;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Network request failed during sync";
        await markAsFailed(db, operation.id, message);
        failed += 1;
      }
    }

    const pendingCount = await getPendingOperationCount();
    return {
      processed,
      synced,
      failed,
      pendingCount,
      syncedOperationTypes: Array.from(syncedTypes),
    };
  } finally {
    syncInProgress = false;
  }
}