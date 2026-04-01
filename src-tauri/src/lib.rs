use std::fs;
use std::sync::Mutex;
use std::path::PathBuf;
use tauri::{Manager, State};

// ── iOS Background Save ──────────────────────────────────────────────────────
#[cfg(target_os = "ios")]
mod ios_background {
    use std::sync::Arc;
    use tauri::{AppHandle, Emitter};

    pub fn register(app: AppHandle) {
        let app = Arc::new(app);
        unsafe {
            use objc::runtime::{Object};
            use objc::{class, msg_send, sel, sel_impl};

            let app_clone = Arc::clone(&app);
            let block_fn = move |_notif: *mut Object| {
                let _ = app_clone.emit("app-did-enter-background", ());
            };

            let boxed: Box<Box<dyn Fn(*mut Object)>> = Box::new(Box::new(block_fn));
            let leaked = Box::into_raw(boxed) as *mut std::ffi::c_void;

            #[repr(C)]
            struct BlockLiteral {
                isa: *const std::ffi::c_void,
                flags: i32,
                reserved: i32,
                invoke: unsafe extern "C" fn(*mut BlockLiteral, *mut Object),
                descriptor: *const std::ffi::c_void,
                context: *mut std::ffi::c_void,
            }

            unsafe extern "C" fn invoke(block: *mut BlockLiteral, notif: *mut Object) {
                let ctx = (*block).context;
                let f: &Box<dyn Fn(*mut Object)> = &*(ctx as *const Box<dyn Fn(*mut Object)>);
                f(notif);
            }

            extern "C" { static _NSConcreteGlobalBlock: std::ffi::c_void; }

            let block_literal = Box::new(BlockLiteral {
                isa: &_NSConcreteGlobalBlock as *const _,
                flags: 0, reserved: 0, invoke,
                descriptor: std::ptr::null(), context: leaked,
            });

            let block_ptr = Box::into_raw(block_literal);
            let nc: *mut Object = msg_send![class!(NSNotificationCenter), defaultCenter];
            let notif_name: *mut Object = msg_send![class!(NSString), stringWithUTF8String: b"UIApplicationDidEnterBackground\0".as_ptr() as *const std::os::raw::c_char];
            
            let _observer: *mut Object = msg_send![nc, addObserverForName: notif_name object: std::ptr::null_mut::<Object>() queue: std::ptr::null_mut::<Object>() usingBlock: block_ptr];
            println!("[Rust/iOS] UIApplicationDidEnterBackground observer registered.");
        }
    }
}

pub struct DbPath(Mutex<PathBuf>);

#[tauri::command]
fn save_local_data(state: State<DbPath>, content: String) -> Result<(), String> {
    let path = state.0.lock().unwrap();
    fs::write(&*path, content).map_err(|e| e.to_string())
}

#[tauri::command]
fn load_local_data(state: State<DbPath>) -> Result<String, String> {
    let path = state.0.lock().unwrap();
    if path.exists() {
        fs::read_to_string(&*path).map_err(|e| e.to_string())
    } else {
        Ok("{}".to_string())
    }
}

#[tauri::command]
fn get_setting(state: State<DbPath>, key: String) -> Result<Option<String>, String> {
    let path = state.0.lock().unwrap().with_file_name(format!("{}.txt", key));
    if path.exists() {
        if let Ok(content) = fs::read_to_string(&path) {
            return Ok(Some(content));
        }
    }
    Ok(None)
}

#[tauri::command]
fn set_setting(state: State<DbPath>, key: String, value: String) -> Result<(), String> {
    let path = state.0.lock().unwrap().with_file_name(format!("{}.txt", key));
    fs::write(path, value).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            save_local_data,
            load_local_data,
            set_setting,
            get_setting
        ])
        .setup(|app| {
            // Local JSON file permanently sitting in Documents folder
            let mut db_dir = app.path().document_dir().unwrap_or_else(|_| app.path().app_data_dir().expect("failed to get app_data_dir"));
            
            #[cfg(not(target_os = "ios"))]
            {
                db_dir = db_dir.join("NovelAIData");
            }
            std::fs::create_dir_all(&db_dir).expect("failed to create data dir");

            let db_path = db_dir.join("novel_data.json");
            println!("[Rust] Pure Local JSON Storage at: {:?}", db_path);
            app.manage(DbPath(Mutex::new(db_path)));

            #[cfg(target_os = "ios")]
            ios_background::register(app.handle().clone());

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
