use std::ffi::OsString;
use std::path::{Path, PathBuf};

/// The Markdown files among a command line.
///
/// Windows hands dragged files to the shortcut's target as positional
/// arguments, so this is the whole "drop a file on the icon" feature. Anything
/// that is not an existing `.md` / `.markdown` file is ignored: the command
/// line can also carry flags and the executable path itself.
pub fn markdown_files<I, S>(args: I, cwd: &Path) -> Vec<String>
where
    I: IntoIterator<Item = S>,
    S: Into<OsString>,
{
    args.into_iter()
        .map(Into::into)
        .map(PathBuf::from)
        .map(|path| {
            if path.is_absolute() {
                path
            } else {
                cwd.join(path)
            }
        })
        .filter(|path| {
            path.is_file()
                && path
                    .extension()
                    .and_then(|extension| extension.to_str())
                    .is_some_and(|extension| {
                        extension.eq_ignore_ascii_case("md")
                            || extension.eq_ignore_ascii_case("markdown")
                    })
        })
        .map(|path| path.to_string_lossy().into_owned())
        .collect()
}

/// Files the process was launched with, read once by the frontend after boot.
#[tauri::command]
pub fn startup_files() -> Vec<String> {
    let cwd = std::env::current_dir().unwrap_or_default();
    markdown_files(std::env::args_os().skip(1), &cwd)
}

#[cfg(test)]
mod tests {
    use super::markdown_files;
    use std::fs;

    #[test]
    fn keeps_only_markdown_files_that_exist() {
        let dir = std::env::temp_dir().join("newmd-launch-test");
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        let note = dir.join("note.md");
        let other = dir.join("photo.png");
        fs::write(&note, "# hi").unwrap();
        fs::write(&other, "x").unwrap();

        let files = markdown_files(
            [
                note.to_string_lossy().into_owned(),
                other.to_string_lossy().into_owned(),
                "--flag".to_string(),
                "missing.md".to_string(),
            ],
            &dir,
        );

        assert_eq!(files, vec![note.to_string_lossy().into_owned()]);
        let _ = fs::remove_dir_all(&dir);
    }
}
