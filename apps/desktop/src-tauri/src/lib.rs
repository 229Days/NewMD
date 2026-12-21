mod commands;

use std::path::Path;

use tauri::{Emitter, Manager};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, args, cwd| {
            let files = commands::launch::markdown_files(args.into_iter().skip(1), Path::new(&cwd));
            if !files.is_empty() {
                let _ = app.emit("open-files", files);
            }
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            commands::print::print_html,
            commands::launch::startup_files,
            commands::fs::pick_folder,
            commands::fs::pick_file,
            commands::fs::pick_save_path,
            commands::fs::list_dir,
            commands::fs::read_text_file,
            commands::fs::read_binary_file,
            commands::fs::write_text_file,
            commands::fs::write_binary_file,
            commands::fs::create_dir,
            commands::fs::rename_path,
            commands::fs::remove_path,
            commands::fs::path_exists,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
