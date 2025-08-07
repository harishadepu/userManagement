import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
let db;

export const initializeDatabase = async ()=>{
    try{db = await open({
        filename: './userManagement.db',
        driver: sqlite3.Database
    });
    await db.exec(`
    CREATE TABLE IF NOT EXISTS managers (
        manager_id TEXT PRIMARY KEY,
        is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS users (
        user_id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        mob_num TEXT NOT NULL,
        pan_num TEXT NOT NULL,
        manager_id TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        is_active INTEGER DEFAULT 1,
        FOREIGN KEY (manager_id) REFERENCES managers(manager_id)
    );
`);
    console.log('Database initialized successfully');
    }catch(error){
        console.error('Error initializing database:', error);
        process.exit(1);
    }
}
export function getDb() {
  if (!db) throw new Error('Database not initialized');
  return db;
}
