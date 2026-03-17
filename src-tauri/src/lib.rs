use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use tauri::{Manager, State};

#[derive(Serialize, Deserialize, Debug)]
pub struct Chapter {
    id: i32,
    project_id: i32,
    title: String,
    content: String,
    order_index: i32,
}

// Helper to disable iCloud backup for a file on iOS/macOS
#[cfg(any(target_os = "ios", target_os = "macos"))]
fn exclude_from_backup(path: &std::path::Path) {
    use std::os::unix::ffi::OsStrExt;
    if !path.exists() { return; }
    
    let c_path = std::ffi::CString::new(path.as_os_str().as_bytes()).unwrap();
    let attr_name = std::ffi::CString::new("com.apple.MobileBackup").unwrap();
    let attr_value: u8 = 1;
    
    unsafe {
        let result = libc::setxattr(
            c_path.as_ptr(),
            attr_name.as_ptr(),
            &attr_value as *const u8 as *const libc::c_void,
            1,
            0,
            0,
        );
        if result == 0 {
            println!("[Rust] Successfully excluded {:?} from iCloud backup", path);
        } else {
            eprintln!("[Rust] Failed to exclude {:?} from iCloud backup: {}", path, std::io::Error::last_os_error());
        }
    }
}

#[cfg(not(any(target_os = "ios", target_os = "macos")))]
fn exclude_from_backup(_path: &std::path::Path) {}

use std::path::PathBuf;
pub struct DbPath(Mutex<PathBuf>);

fn get_conn(path_state: &State<DbPath>) -> Result<Connection, String> {
    let path = path_state.0.lock().unwrap();
    let conn = Connection::open(&*path).map_err(|e| e.to_string())?;
    
    // Optimization for mobile: WAL mode prevents locking and ensures faster writes
    conn.execute("PRAGMA journal_mode=WAL", []).ok();
    conn.execute("PRAGMA synchronous=NORMAL", []).ok();
    conn.execute("PRAGMA busy_timeout=5000", []).ok();
    
    Ok(conn)
}

#[tauri::command]
fn get_chapters(state: State<DbPath>, project_id: i32) -> Result<Vec<Chapter>, String> {
    let db = get_conn(&state)?;
    let mut stmt = db
        .prepare("SELECT id, project_id, title, content, order_index FROM chapters WHERE project_id = ? ORDER BY order_index")
        .map_err(|e| e.to_string())?;
    
    let chapters = stmt
        .query_map(params![project_id], |row| {
            Ok(Chapter {
                id: row.get(0)?,
                project_id: row.get(1)?,
                title: row.get(2)?,
                content: row.get(3)?,
                order_index: row.get(4)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(chapters)
}

#[tauri::command]
fn save_chapter(state: State<DbPath>, id: i32, content: String) -> Result<(), String> {
    let db = get_conn(&state)?;
    println!("[Rust] Saving chapter {}: {} chars", id, content.len());
    
    let result = db.execute(
        "UPDATE chapters SET content = ? WHERE id = ?",
        params![content, id]
    ).map_err(|e| {
        eprintln!("[Rust] Save error: {}", e);
        e.to_string()
    })?;

    if result == 0 {
        db.execute(
            "INSERT INTO chapters (id, project_id, title, content, order_index) VALUES (?, 1, 'Untitled', ?, 0) 
             ON CONFLICT(id) DO UPDATE SET content = excluded.content",
            params![id, content]
        ).map_err(|e| {
            eprintln!("[Rust] UPSERT error: {}", e);
            e.to_string()
        })?;
    }
    
    // Force a WAL checkpoint to ensure data is on disk immediately
    db.execute("PRAGMA wal_checkpoint(TRUNCATE)", []).ok();
    
    Ok(())
}

#[tauri::command]
fn add_chapter(state: State<DbPath>, project_id: i32, title: String) -> Result<i32, String> {
    let db = get_conn(&state)?;
    db.execute(
        "INSERT INTO chapters (project_id, title, content, order_index) VALUES (?, ?, ?, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM chapters WHERE project_id = ?))",
        params![project_id, title, "", project_id],
    )
    .map_err(|e| e.to_string())?;
    Ok(db.last_insert_rowid() as i32)
}

#[tauri::command]
fn delete_chapter(state: State<DbPath>, id: i32) -> Result<(), String> {
    let db = get_conn(&state)?;
    db.execute("DELETE FROM chapters WHERE id = ?", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn rename_chapter(state: State<DbPath>, id: i32, title: String) -> Result<(), String> {
    let db = get_conn(&state)?;
    db.execute("UPDATE chapters SET title = ? WHERE id = ?", params![title, id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn update_project_name(state: State<DbPath>, id: i32, name: String) -> Result<(), String> {
    let db = get_conn(&state)?;
    db.execute("UPDATE projects SET name = ? WHERE id = ?", params![name, id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[derive(Serialize, Deserialize, Debug)]
pub struct Scene {
    id: i32,
    project_id: i32,
    title: String,
    summary: String,
    act: String,
    pov: String,
    setting: String,
    status: String,
    scene_type: String, // 'type' is a reserved keyword in some contexts, using scene_type
    order_index: i32,
}

#[tauri::command]
fn get_scenes(state: State<DbPath>, project_id: i32) -> Result<Vec<Scene>, String> {
    let db = get_conn(&state)?;
    let mut stmt = db
        .prepare("SELECT id, project_id, title, summary, act, pov, setting, status, scene_type, order_index FROM scenes WHERE project_id = ? ORDER BY order_index")
        .map_err(|e| e.to_string())?;
    
    let scenes = stmt
        .query_map(params![project_id], |row| {
            Ok(Scene {
                id: row.get(0)?,
                project_id: row.get(1)?,
                title: row.get(2).unwrap_or_default(),
                summary: row.get(3).unwrap_or_default(),
                act: row.get(4).unwrap_or_default(),
                pov: row.get(5).unwrap_or_default(),
                setting: row.get(6).unwrap_or_default(),
                status: row.get(7).unwrap_or_default(),
                scene_type: row.get(8).unwrap_or_default(),
                order_index: row.get(9).unwrap_or(0),
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(scenes)
}

#[tauri::command]
fn add_scene(
    state: State<DbPath>, 
    project_id: i32, 
    title: String, 
    summary: String,
    act: String,
    pov: String,
    setting: String,
    status: String,
    scene_type: String
) -> Result<i32, String> {
    let db = get_conn(&state)?;
    db.execute(
        "INSERT INTO scenes (project_id, title, summary, act, pov, setting, status, scene_type, order_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        params![project_id, title, summary, act, pov, setting, status, scene_type, 0],
    )
    .map_err(|e| e.to_string())?;
    Ok(db.last_insert_rowid() as i32)
}

#[tauri::command]
fn update_scene(
    state: State<DbPath>, 
    id: i32, 
    title: String, 
    summary: String, 
    act: String,
    pov: String,
    setting: String,
    status: String,
    scene_type: String
) -> Result<(), String> {
    let db = get_conn(&state)?;
    db.execute(
        "UPDATE scenes SET title = ?, summary = ?, act = ?, pov = ?, setting = ?, status = ?, scene_type = ? WHERE id = ?",
        params![title, summary, act, pov, setting, status, scene_type, id],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

#[derive(Serialize, Deserialize, Debug)]
pub struct Act {
    id: i32,
    project_id: i32,
    title: String,
    subtitle: String,
    color: String,
    order_index: i32,
}

#[tauri::command]
fn get_acts(state: State<DbPath>, project_id: i32) -> Result<Vec<Act>, String> {
    let db = get_conn(&state)?;
    let mut stmt = db
        .prepare("SELECT id, project_id, title, subtitle, color, order_index FROM acts WHERE project_id = ? ORDER BY order_index")
        .map_err(|e| e.to_string())?;
    
    let acts = stmt
        .query_map(params![project_id], |row| {
            Ok(Act {
                id: row.get(0)?,
                project_id: row.get(1)?,
                title: row.get(2).unwrap_or_default(),
                subtitle: row.get(3).unwrap_or_default(),
                color: row.get(4).unwrap_or_else(|_| "indigo".to_string()),
                order_index: row.get(5).unwrap_or(0),
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(acts)
}

#[tauri::command]
fn add_act(state: State<DbPath>, project_id: i32, title: String, subtitle: String, color: String) -> Result<i32, String> {
    let db = get_conn(&state)?;
    db.execute(
        "INSERT INTO acts (project_id, title, subtitle, color, order_index) VALUES (?, ?, ?, ?, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM acts))",
        params![project_id, title, subtitle, color],
    )
    .map_err(|e| e.to_string())?;
    Ok(db.last_insert_rowid() as i32)
}

#[tauri::command]
fn update_act(state: State<DbPath>, id: i32, title: String, subtitle: String, color: String) -> Result<(), String> {
    let db = get_conn(&state)?;
    db.execute(
        "UPDATE acts SET title = ?, subtitle = ?, color = ? WHERE id = ?",
        params![title, subtitle, color, id],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn delete_act(state: State<DbPath>, id: i32) -> Result<(), String> {
    let db = get_conn(&state)?;
    db.execute("DELETE FROM acts WHERE id = ?", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn delete_scene(state: State<DbPath>, id: i32) -> Result<(), String> {
    let db = get_conn(&state)?;
    db.execute("DELETE FROM scenes WHERE id = ?", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct Character {
    id: i32,
    project_id: i32,
    name: String,
    role: String,
    bio: String,
    traits: String, // Stored as comma-separated or JSON string
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct Location {
    id: i32,
    project_id: i32,
    name: String,
    description: String,
    importance: String,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct WorldItem {
    id: i32,
    project_id: i32,
    item_type: String, // 'culture', 'religion'
    name: String,
    description: String,
}

#[tauri::command]
fn get_characters(state: State<DbPath>, project_id: i32) -> Result<Vec<Character>, String> {
    let db = get_conn(&state)?;
    let mut stmt = db.prepare("SELECT id, project_id, name, role, bio, traits FROM characters WHERE project_id = ?").map_err(|e| e.to_string())?;
    let chars = stmt.query_map(params![project_id], |row| {
        Ok(Character {
            id: row.get(0)?,
            project_id: row.get(1)?,
            name: row.get(2).unwrap_or_default(),
            role: row.get(3).unwrap_or_default(),
            bio: row.get(4).unwrap_or_default(),
            traits: row.get(5).unwrap_or_default(),
        })
    }).map_err(|e| e.to_string())?.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())?;
    Ok(chars)
}

#[tauri::command]
fn save_character(state: State<DbPath>, character: Character) -> Result<i32, String> {
    let db = get_conn(&state)?;
    if character.id == 0 {
        db.execute(
            "INSERT INTO characters (project_id, name, role, bio, traits) VALUES (?, ?, ?, ?, ?)",
            params![character.project_id, character.name, character.role, character.bio, character.traits],
        ).map_err(|e| e.to_string())?;
        Ok(db.last_insert_rowid() as i32)
    } else {
        db.execute(
            "UPDATE characters SET name = ?, role = ?, bio = ?, traits = ? WHERE id = ?",
            params![character.name, character.role, character.bio, character.traits, character.id],
        ).map_err(|e| e.to_string())?;
        Ok(character.id)
    }
}

#[tauri::command]
fn delete_character(state: State<DbPath>, id: i32) -> Result<(), String> {
    let db = get_conn(&state)?;
    db.execute("DELETE FROM characters WHERE id = ?", params![id]).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn get_locations(state: State<DbPath>, project_id: i32) -> Result<Vec<Location>, String> {
    let db = get_conn(&state)?;
    let mut stmt = db.prepare("SELECT id, project_id, name, description, importance FROM locations WHERE project_id = ?").map_err(|e| e.to_string())?;
    let locs = stmt.query_map(params![project_id], |row| {
        Ok(Location {
            id: row.get(0)?,
            project_id: row.get(1)?,
            name: row.get(2).unwrap_or_default(),
            description: row.get(3).unwrap_or_default(),
            importance: row.get(4).unwrap_or_default(),
        })
    }).map_err(|e| e.to_string())?.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())?;
    Ok(locs)
}

#[tauri::command]
fn save_location(state: State<DbPath>, location: Location) -> Result<i32, String> {
    let db = get_conn(&state)?;
    if location.id == 0 {
        db.execute(
            "INSERT INTO locations (project_id, name, description, importance) VALUES (?, ?, ?, ?)",
            params![location.project_id, location.name, location.description, location.importance],
        ).map_err(|e| e.to_string())?;
        Ok(db.last_insert_rowid() as i32)
    } else {
        db.execute(
            "UPDATE locations SET name = ?, description = ?, importance = ? WHERE id = ?",
            params![location.name, location.description, location.importance, location.id],
        ).map_err(|e| e.to_string())?;
        Ok(location.id)
    }
}

#[tauri::command]
fn delete_location(state: State<DbPath>, id: i32) -> Result<(), String> {
    let db = get_conn(&state)?;
    db.execute("DELETE FROM locations WHERE id = ?", params![id]).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn get_world_items(state: State<DbPath>, project_id: i32, item_type: String) -> Result<Vec<WorldItem>, String> {
    let db = get_conn(&state)?;
    let mut stmt = db.prepare("SELECT id, project_id, item_type, name, description FROM world_items WHERE project_id = ? AND item_type = ?").map_err(|e| e.to_string())?;
    let items = stmt.query_map(params![project_id, item_type], |row| {
        Ok(WorldItem {
            id: row.get(0)?,
            project_id: row.get(1)?,
            item_type: row.get(2)?,
            name: row.get(3).unwrap_or_default(),
            description: row.get(4).unwrap_or_default(),
        })
    }).map_err(|e| e.to_string())?.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())?;
    Ok(items)
}

#[tauri::command]
fn save_world_item(state: State<DbPath>, item: WorldItem) -> Result<i32, String> {
    let db = get_conn(&state)?;
    if item.id == 0 {
        db.execute(
            "INSERT INTO world_items (project_id, item_type, name, description) VALUES (?, ?, ?, ?)",
            params![item.project_id, item.item_type, item.name, item.description],
        ).map_err(|e| e.to_string())?;
        Ok(db.last_insert_rowid() as i32)
    } else {
        db.execute(
            "UPDATE world_items SET name = ?, description = ? WHERE id = ?",
            params![item.name, item.description, item.id],
        ).map_err(|e| e.to_string())?;
        Ok(item.id)
    }
}

#[tauri::command]
fn delete_world_item(state: State<DbPath>, id: i32) -> Result<(), String> {
    let db = get_conn(&state)?;
    db.execute("DELETE FROM world_items WHERE id = ?", params![id]).map_err(|e| e.to_string())?;
    Ok(())
}

#[derive(Serialize, Deserialize, Debug)]
pub struct ProjectMetadata {
    id: i32,
    name: String,
    author: String,
    theme_genre: String,
    theme_premise: String,
    theme_tone: String,
}

#[tauri::command]
fn get_project_metadata(state: State<DbPath>, id: i32) -> Result<ProjectMetadata, String> {
    let db = get_conn(&state)?;
    let mut stmt = db.prepare("SELECT id, name, author, theme_genre, theme_premise, theme_tone FROM projects WHERE id = ?").map_err(|e| e.to_string())?;
    let meta = stmt.query_row(params![id], |row| {
        Ok(ProjectMetadata {
            id: row.get(0)?,
            name: row.get(1)?,
            author: row.get(2).unwrap_or_default(),
            theme_genre: row.get(3).unwrap_or_else(|_| "Fantasy".to_string()),
            theme_premise: row.get(4).unwrap_or_default(),
            theme_tone: row.get(5).unwrap_or_else(|_| "Epic".to_string()),
        })
    }).map_err(|e| e.to_string())?;
    Ok(meta)
}

#[tauri::command]
fn update_project_metadata(state: State<DbPath>, id: i32, name: String, author: String) -> Result<(), String> {
    let db = get_conn(&state)?;
    db.execute(
        "UPDATE projects SET name = ?, author = ? WHERE id = ?",
        params![name, author, id],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn update_project_theme(state: State<DbPath>, id: i32, genre: String, premise: String, tone: String) -> Result<(), String> {
    let db = get_conn(&state)?;
    db.execute(
        "UPDATE projects SET theme_genre = ?, theme_premise = ?, theme_tone = ? WHERE id = ?",
        params![genre, premise, tone, id],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let app_dir = app.path().app_data_dir().expect("failed to get app data dir");
            std::fs::create_dir_all(&app_dir).expect("failed to create app data dir");
            let db_path = app_dir.join("novel.db");
            println!("[Rust] Pure Local Storage initialized at: {:?}", db_path);
            
            // Run migrations/startup check with a local connection that closes
            {
                let conn = Connection::open(&db_path).expect("failed to open database during setup");
                
                conn.execute(
                    "CREATE TABLE IF NOT EXISTS projects (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        name TEXT NOT NULL,
                        author TEXT DEFAULT '',
                        theme_genre TEXT DEFAULT 'Fantasy',
                        theme_premise TEXT DEFAULT '',
                        theme_tone TEXT DEFAULT 'Epic',
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                    )",
                    [],
                ).unwrap();

                // Migration for existing projects table
                let _ = conn.execute("ALTER TABLE projects ADD COLUMN author TEXT DEFAULT ''", []);
                let _ = conn.execute("ALTER TABLE projects ADD COLUMN theme_genre TEXT DEFAULT 'Fantasy'", []);
                let _ = conn.execute("ALTER TABLE projects ADD COLUMN theme_premise TEXT DEFAULT ''", []);
                let _ = conn.execute("ALTER TABLE projects ADD COLUMN theme_tone TEXT DEFAULT 'Epic'", []);

                conn.execute(
                    "CREATE TABLE IF NOT EXISTS chapters (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        project_id INTEGER,
                        title TEXT,
                        content TEXT,
                        order_index INTEGER
                    )",
                    [],
                ).unwrap();

                conn.execute(
                    "CREATE TABLE IF NOT EXISTS scenes (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        project_id INTEGER,
                        title TEXT,
                        summary TEXT,
                        act TEXT,
                        pov TEXT DEFAULT '',
                        setting TEXT DEFAULT '',
                        status TEXT DEFAULT 'Draft',
                        scene_type TEXT DEFAULT 'Standard',
                        order_index INTEGER
                    )",
                    [],
                ).unwrap();

                conn.execute(
                    "CREATE TABLE IF NOT EXISTS acts (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        project_id INTEGER,
                        title TEXT,
                        subtitle TEXT,
                        color TEXT,
                        order_index INTEGER
                    )",
                    [],
                ).unwrap();

                conn.execute(
                    "CREATE TABLE IF NOT EXISTS characters (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        project_id INTEGER,
                        name TEXT,
                        role TEXT,
                        bio TEXT,
                        traits TEXT
                    )",
                    [],
                ).unwrap();

                conn.execute(
                    "CREATE TABLE IF NOT EXISTS locations (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        project_id INTEGER,
                        name TEXT,
                        description TEXT,
                        importance TEXT
                    )",
                    [],
                ).unwrap();

                conn.execute(
                    "CREATE TABLE IF NOT EXISTS world_items (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        project_id INTEGER,
                        item_type TEXT, -- 'culture', 'religion'
                        name TEXT,
                        description TEXT
                    )",
                    [],
                ).unwrap();

                // Migration / Field additions
                let _ = conn.execute("ALTER TABLE scenes ADD COLUMN pov TEXT DEFAULT ''", []);
                let _ = conn.execute("ALTER TABLE scenes ADD COLUMN setting TEXT DEFAULT ''", []);
                let _ = conn.execute("ALTER TABLE scenes ADD COLUMN status TEXT DEFAULT 'Draft'", []);
                let _ = conn.execute("ALTER TABLE scenes ADD COLUMN scene_type TEXT DEFAULT 'Standard'", []);

                // Default Acts
                let count: i32 = conn.query_row("SELECT COUNT(*) FROM acts WHERE project_id = 1", [], |r| r.get(0)).unwrap_or(0);
                if count == 0 {
                    let _ = conn.execute("INSERT INTO acts (project_id, title, subtitle, color, order_index) VALUES (1, 'Act I', 'Foundation', 'indigo', 1)", []);
                    let _ = conn.execute("INSERT INTO acts (project_id, title, subtitle, color, order_index) VALUES (1, 'Act II', 'Evolution', 'purple', 2)", []);
                    let _ = conn.execute("INSERT INTO acts (project_id, title, subtitle, color, order_index) VALUES (1, 'Act III', 'Resolution', 'pink', 3)", []);
                }

                // Ensure default project exists
                conn.execute(
                    "INSERT OR IGNORE INTO projects (id, name) VALUES (1, 'Aetheris Story')",
                    [],
                ).ok();

                // Ensure at least one chapter exists for project 1
                let chapter_count: i32 = conn.query_row("SELECT COUNT(*) FROM chapters WHERE project_id = 1", [], |r| r.get(0)).unwrap_or(0);
                if chapter_count == 0 {
                    conn.execute(
                        "INSERT INTO chapters (project_id, title, content, order_index) VALUES (1, 'Chapter 1', 'Begin your saga...', 1)",
                        [],
                    ).ok();
                }
                
                // Final Checkpoint for migrations
                conn.execute("PRAGMA wal_checkpoint(TRUNCATE)", []).ok();
            }

            // Apply iCloud exclusion to the main DB and its WAL files
            exclude_from_backup(&db_path);
            exclude_from_backup(&app_dir.join("novel.db-wal"));
            exclude_from_backup(&app_dir.join("novel.db-shm"));

            app.manage(DbPath(Mutex::new(db_path)));
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_chapters,
            save_chapter,
            add_chapter,
            delete_chapter,
            rename_chapter,
            update_project_metadata,
            get_scenes,
            add_scene,
            update_scene,
            delete_scene,
            get_acts,
            add_act,
            update_act,
            delete_act,
            get_characters,
            save_character,
            delete_character,
            get_locations,
            save_location,
            delete_location,
            get_world_items,
            save_world_item,
            delete_world_item,
            get_project_metadata,
            update_project_theme
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
