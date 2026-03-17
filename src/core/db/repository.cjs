const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');

/**
 * SQLite Database Repository
 * Handles all local persistence for novels, characters, and settings.
 */
class Repository {
    constructor() {
        const dbPath = path.join(app.getPath('userData'), 'novel_ai.db');
        this.db = new Database(dbPath);
        this.init();
    }

    init() {
        // Create tables if they don't exist
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS projects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS chapters (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id INTEGER,
                title TEXT,
                content TEXT,
                order_index INTEGER,
                FOREIGN KEY(project_id) REFERENCES projects(id)
            );

            CREATE TABLE IF NOT EXISTS characters (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id INTEGER,
                name TEXT,
                role TEXT,
                bio TEXT,
                tags TEXT,
                FOREIGN KEY(project_id) REFERENCES projects(id)
            );

            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT
            );
        `);
    }

    // Example methods
    getChapters(projectId) {
        return this.db.prepare('SELECT * FROM chapters WHERE project_id = ? ORDER BY order_index').all(projectId);
    }

    saveChapter(id, content) {
        return this.db.prepare('UPDATE chapters SET content = ? WHERE id = ?').run(content, id);
    }

    addChapter(projectId, title) {
        const info = this.db.prepare('INSERT INTO chapters (project_id, title, content, order_index) VALUES (?, ?, ?, ?)')
            .run(projectId, title, '', 0);
        return info.lastInsertRowid;
    }
}

module.exports = new Repository();
