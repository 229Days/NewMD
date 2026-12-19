/**
 * Handing an exported page to the system's printer (ADR-0005 §2.9).
 *
 * This is the browser path. The page is the one the HTML backend already
 * writes, and the conversion to PDF belongs to the print dialog's own "Print
 * to PDF" — so nothing here is a second renderer. The desktop shell replaces
 * this path through `PlatformAdapter.printHtml`: WebView2 ignores an iframe's
 * `print()` (HANDOFF §3.24), so there a real top-level window is used instead.
 *
 * The frame exists for one reason: `print()` prints the window it is called on,
 * and the app's own window is the editor. So the page is loaded into a frame
 * nobody sees, and that frame is what the dialog opens on. Zero-sized rather
 * than hidden — `display: none` and `visibility: hidden` both print blank
 * pages — and removed once the dialog closes, which is what stops a second
 * press from finding the previous page still mounted.
 *
 * The page is waited for, not printed on arrival: a frame prints what has
 * rendered, and a picture still in flight would print as a hole.
 */
export function printHtml(html: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const frame = document.createElement("iframe");
    frame.style.position = "fixed";
    frame.style.right = "0";
    frame.style.bottom = "0";
    frame.style.width = "0";
    frame.style.height = "0";
    frame.style.border = "0";
    // Its content is the printed page, not a part of the app: nothing in it is
    // the reader's to navigate until the dialog opens on it.
    frame.setAttribute("aria-hidden", "true");

    const finish = (error?: unknown): void => {
      frame.remove();
      if (error === undefined) resolve();
      else reject(error);
    };

    frame.addEventListener(
      "load",
      () => {
        try {
          frame.contentWindow?.print();
          finish();
        } catch (err) {
          // Propagated rather than reported here: this module has no toast, and
          // a failed print that said nothing would be indistinguishable from
          // one that worked.
          finish(err);
        }
      },
      { once: true },
    );

    frame.srcdoc = html;
    document.body.append(frame);
  });
}
