import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'erp.db');

declare global {
  // eslint-disable-next-line no-var
  var __db: Database.Database | undefined;
}

function initDb(): Database.Database {
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  applySchema(db);
  return db;
}

function applySchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL,
      email       TEXT UNIQUE,
      phone       TEXT,
      address     TEXT,
      city        TEXT,
      country     TEXT,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      sku               TEXT NOT NULL UNIQUE,
      name              TEXT NOT NULL,
      description       TEXT,
      unit_price        REAL NOT NULL DEFAULT 0,
      quantity_on_hand  INTEGER NOT NULL DEFAULT 0,
      reorder_level     INTEGER NOT NULL DEFAULT 0,
      created_at        TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id   INTEGER NOT NULL REFERENCES customers(id),
      status        TEXT NOT NULL DEFAULT 'draft',
      order_date    TEXT NOT NULL DEFAULT (date('now')),
      notes         TEXT,
      total_amount  REAL NOT NULL DEFAULT 0,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id  INTEGER NOT NULL REFERENCES products(id),
      quantity    INTEGER NOT NULL DEFAULT 1,
      unit_price  REAL NOT NULL,
      line_total  REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id        INTEGER NOT NULL REFERENCES orders(id),
      customer_id     INTEGER NOT NULL REFERENCES customers(id),
      invoice_number  TEXT NOT NULL UNIQUE,
      issue_date      TEXT NOT NULL DEFAULT (date('now')),
      due_date        TEXT NOT NULL,
      status          TEXT NOT NULL DEFAULT 'unpaid',
      amount_due      REAL NOT NULL,
      notes           TEXT,
      created_at      TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

const db: Database.Database = globalThis.__db ?? initDb();
if (process.env.NODE_ENV !== 'production') globalThis.__db = db;

export default db;
