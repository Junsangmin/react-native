import * as SQLite from 'expo-sqlite';
import { Customer, Reminder, TagId } from '../types/models';

const db = SQLite.openDatabaseSync('customermemo.db');

// 데이터베이스 초기화
export function initDatabase() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      oneLine TEXT,
      memo TEXT,
      carInterest TEXT,
      tagIds TEXT,
      lastContactAt TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY,
      customerId TEXT NOT NULL,
      title TEXT NOT NULL,
      dueAt TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (customerId) REFERENCES customers(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
    CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);
    CREATE INDEX IF NOT EXISTS idx_reminders_dueAt ON reminders(dueAt);
    CREATE INDEX IF NOT EXISTS idx_reminders_customerId ON reminders(customerId);
  `);
}

// Customer CRUD
export const customerRepo = {
  create: (customer: Customer) => {
    const tagIds = JSON.stringify(customer.tagIds);
    db.runSync(
      `INSERT INTO customers (id, name, phone, oneLine, memo, carInterest, tagIds, lastContactAt, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [customer.id, customer.name, customer.phone, customer.oneLine, customer.memo,
       customer.carInterest, tagIds, customer.lastContactAt || null, customer.createdAt, customer.updatedAt]
    );
  },

  update: (customer: Customer) => {
    const tagIds = JSON.stringify(customer.tagIds);
    db.runSync(
      `UPDATE customers SET name=?, phone=?, oneLine=?, memo=?, carInterest=?, tagIds=?, lastContactAt=?, updatedAt=? WHERE id=?`,
      [customer.name, customer.phone, customer.oneLine, customer.memo,
       customer.carInterest, tagIds, customer.lastContactAt || null, customer.updatedAt, customer.id]
    );
  },

  delete: (id: string) => {
    db.runSync('DELETE FROM customers WHERE id=?', [id]);
  },

  getById: (id: string): Customer | null => {
    const result = db.getFirstSync<any>('SELECT * FROM customers WHERE id=?', [id]);
    if (!result) return null;
    return {
      ...result,
      tagIds: JSON.parse(result.tagIds || '[]'),
    };
  },

  list: (options?: { query?: string; tagId?: TagId }): Customer[] => {
    let sql = 'SELECT * FROM customers WHERE 1=1';
    const params: any[] = [];

    if (options?.query) {
      sql += ' AND (name LIKE ? OR phone LIKE ? OR oneLine LIKE ? OR memo LIKE ?)';
      const searchTerm = `%${options.query}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (options?.tagId) {
      sql += ' AND tagIds LIKE ?';
      params.push(`%"${options.tagId}"%`);
    }

    sql += ' ORDER BY updatedAt DESC';

    const results = db.getAllSync<any>(sql, params);
    return results.map(r => ({
      ...r,
      tagIds: JSON.parse(r.tagIds || '[]'),
    }));
  },

  findByPhone: (phone: string): Customer | null => {
    const normalized = phone.replace(/\D/g, '');
    const result = db.getFirstSync<any>('SELECT * FROM customers WHERE phone LIKE ?', [`%${normalized}%`]);
    if (!result) return null;
    return {
      ...result,
      tagIds: JSON.parse(result.tagIds || '[]'),
    };
  },
};

// Reminder CRUD
export const reminderRepo = {
  create: (reminder: Reminder) => {
    db.runSync(
      `INSERT INTO reminders (id, customerId, title, dueAt, completed, createdAt) VALUES (?, ?, ?, ?, ?, ?)`,
      [reminder.id, reminder.customerId, reminder.title, reminder.dueAt, reminder.completed ? 1 : 0, reminder.createdAt]
    );
  },

  update: (reminder: Reminder) => {
    db.runSync(
      `UPDATE reminders SET title=?, dueAt=?, completed=? WHERE id=?`,
      [reminder.title, reminder.dueAt, reminder.completed ? 1 : 0, reminder.id]
    );
  },

  delete: (id: string) => {
    db.runSync('DELETE FROM reminders WHERE id=?', [id]);
  },

  getById: (id: string): Reminder | null => {
    const result = db.getFirstSync<any>('SELECT * FROM reminders WHERE id=?', [id]);
    if (!result) return null;
    return {
      ...result,
      completed: result.completed === 1,
    };
  },

  listByCustomer: (customerId: string): Reminder[] => {
    const results = db.getAllSync<any>('SELECT * FROM reminders WHERE customerId=? ORDER BY dueAt ASC', [customerId]);
    return results.map(r => ({
      ...r,
      completed: r.completed === 1,
    }));
  },

  listUpcoming: (limit: number = 10): Reminder[] => {
    const now = new Date().toISOString();
    const results = db.getAllSync<any>(
      'SELECT * FROM reminders WHERE completed=0 AND dueAt >= ? ORDER BY dueAt ASC LIMIT ?',
      [now, limit]
    );
    return results.map(r => ({
      ...r,
      completed: r.completed === 1,
    }));
  },
};
