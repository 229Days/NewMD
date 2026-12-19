use std::io::{Read, Write};
use std::net::TcpListener;
use std::thread;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder};

/// Serve the print page over loopback and close the window once it reports
/// `afterprint`.
///
/// WebView2 does not navigate a window to a `file:` page (it stays blank), and
/// a data URL is size-limited; a one-shot loopback server carries the exported
/// HTML at any size without touching the app's asset protocol. The page's
/// `afterprint` handler fetches `/afterprint`; that request closes the window
/// from the main thread, because `window.close()` is ignored in WebView2 for a
/// window it did not script-open.
fn serve_print(app: AppHandle, label: String, body: String) -> Result<String, String> {
    let listener = TcpListener::bind(("127.0.0.1", 0)).map_err(|err| err.to_string())?;
    listener
        .set_nonblocking(true)
        .map_err(|err| err.to_string())?;
    let port = listener.local_addr().map_err(|err| err.to_string())?.port();
    thread::spawn(move || {
        let deadline = Instant::now() + Duration::from_secs(600);
        while Instant::now() < deadline {
            match listener.accept() {
                Ok((mut stream, _)) => {
                    let _ = stream.set_read_timeout(Some(Duration::from_secs(2)));
                    let mut request = [0_u8; 4096];
                    let read = stream.read(&mut request).unwrap_or(0);
                    let request = String::from_utf8_lossy(&request[..read]);
                    if request.starts_with("GET /afterprint") {
                        let response = "HTTP/1.1 204 No Content\r\nContent-Length: 0\r\nConnection: close\r\n\r\n";
                        let _ = stream.write_all(response.as_bytes());
                        let app_close = app.clone();
                        let label_close = label.clone();
                        let _ = app.run_on_main_thread(move || {
                            if let Some(window) = app_close.get_webview_window(&label_close) {
                                let _ = window.close();
                            }
                        });
                        break;
                    } else if request.starts_with("GET /print") {
                        let header = format!(
                            "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n",
                            body.len()
                        );
                        let _ = stream.write_all(header.as_bytes());
                        let _ = stream.write_all(body.as_bytes());
                    } else {
                        let response = "HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n";
                        let _ = stream.write_all(response.as_bytes());
                    }
                }
                Err(err) if err.kind() == std::io::ErrorKind::WouldBlock => {
                    thread::sleep(Duration::from_millis(20));
                }
                Err(_) => break,
            }
        }
    });

    Ok(format!("http://127.0.0.1:{port}/print"))
}

/// Print an exported HTML page through WebView2's own print dialog.
///
/// `iframe.contentWindow.print()` is a no-op inside WebView2 (the same call
/// works in a normal browser), so the page is opened in a short-lived top-level
/// window. Its script waits for fonts and images, calls `window.print()` — the
/// call WebView2 does honour — and reports `afterprint` so the window can be
/// closed again. The command must stay async: a sync command runs on the main
/// thread, where building a window deadlocks the event loop.
#[tauri::command]
pub async fn print_html(app: AppHandle, html: String) -> Result<(), String> {
    let stamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_millis())
        .unwrap_or(0);
    let label = format!("print-preview-{stamp}");

    let script = r#"
<script>
(() => {
  window.addEventListener("afterprint", () => {
    try { fetch("/afterprint").catch(() => {}); } catch (err) {}
  });
  const go = () => setTimeout(() => window.print(), 200);
  window.addEventListener("load", () => {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    else go();
  });
})();
</script>
"#;
    let page = match html.rfind("</body>") {
        Some(at) => format!("{}{}{}", &html[..at], script, &html[at..]),
        None => format!("{html}{script}"),
    };

    let url = serve_print(app.clone(), label.clone(), page)?;
    let url = tauri::Url::parse(&url).map_err(|err| err.to_string())?;

    WebviewWindowBuilder::new(&app, &label, WebviewUrl::External(url))
        .title("一页如歌 — 打印")
        .inner_size(960.0, 720.0)
        .build()
        .map_err(|err| err.to_string())?;

    Ok(())
}
