import { getDb } from "../db/database.js";


export const getManagerById = async (manager_id) => {
  const db = getDb();
  const manager = await db.get(
    `SELECT * FROM managers WHERE manager_id = ?`,
    [manager_id]
  );
  return manager || null;
};


export const createManager = async (manager_id) => {
  const db = getDb();
  await db.run(
    `INSERT INTO managers (manager_id, is_active) VALUES (?, 1)`,
    [manager_id]
  );
};

export const getAllActiveManagers = async () => {
  const db = getDb();
  const managers = await db.all(
    `SELECT * FROM managers WHERE is_active = 1`
  );
  return managers;
};

export const deactivateManager = async (manager_id) => {
  const db = getDb();
  await db.run(
    `UPDATE managers SET is_active = 0 WHERE manager_id = ?`,
    [manager_id]
  );
};