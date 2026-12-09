/**
 * Handing a page to the system's printer (ADR-0005 §2.9).
 *
 * The PDF backend is the HTML backend plus this: a frame the reader never sees,
 * the page inside it, and the print dialog opened on that frame. What can be
 * checked here is the seam — what is put in the frame, when it is asked to
 * print, and that it is taken away again afterwards. What the dialog then does
 * with the page (pagination, Chinese fonts, the reader choosing "Print to PDF")
 * needs a real WebView and is on the manual checklist.
 *
 * Two halves of the browser are missing rather than mocked. jsdom does not
 * render a frame's `srcdoc` at all, so the page's presence is asserted on the
 * attribute the browser would read rather than on parsed content; and jsdom's
 * `print` is a function that reports itself unimplemented, so each test puts
 * its own where the dialog would open. Both seams are exactly where this module
 * meets the host, which is why the tests stop there.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { printHtml } from "../src/index";

const PAGE =
  "<!doctype html><html><head><title>T</title></head><body><p>Buy milk.</p></body></html>";

/** Put a recorder where the print dialog would open, as the frame is inserted. */
function recordPrints(options: { throws?: boolean } = {}): string[] {
  const printed: string[] = [];
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLIFrameElement)) continue;
        const frame = node;
        frame.contentWindow!.print = () => {
          if (options.throws) throw new Error("no printer");
          printed.push(frame.srcdoc);
        };
      }
    }
  });
  observer.observe(document.body, { childList: true });
  return printed;
}

function frames(): HTMLIFrameElement[] {
  return Array.from(document.querySelectorAll("iframe"));
}

afterEach(() => {
  // Every test ends the same way, and a leftover frame would make the next one
  // pass for the wrong reason.
  expect(frames()).toHaveLength(0);
});

describe("printing the page", () => {
  it("puts the page in a frame and asks that frame to print it", async () => {
    const printed = recordPrints();

    const pending = printHtml(PAGE);
    // Inserted before the load it waits for: the page is the frame's `srcdoc`,
    // which is what the browser reads and jsdom declines to render.
    expect(frames()[0]?.srcdoc).toBe(PAGE);

    await pending;
    expect(printed).toEqual([PAGE]);
  });

  it("prints only once the frame is part of the page", async () => {
    // A frame that is not attached prints nothing in a browser, and says
    // nothing about it.
    let attachedWhenPrinted: boolean | null = null;
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLIFrameElement)) continue;
          node.contentWindow!.print = () => {
            attachedWhenPrinted = node.isConnected;
          };
        }
      }
    });
    observer.observe(document.body, { childList: true });

    await printHtml(PAGE);
    expect(attachedWhenPrinted).toBe(true);
  });

  it("keeps the frame out of the reader's view and out of the layout", async () => {
    const printed = recordPrints();

    const pending = printHtml(PAGE);
    const frame = frames()[0]!;
    // Zero-sized rather than hidden: `display: none` and `visibility: hidden`
    // both print blank pages, so the frame has to stay renderable while taking
    // up no room.
    expect(frame.style.position).toBe("fixed");
    expect(frame.style.width).toBe("0px");
    expect(frame.style.height).toBe("0px");
    expect(frame.style.borderWidth).toBe("0px");
    // Nothing in it is the reader's to read until the dialog opens on it.
    expect(frame.getAttribute("aria-hidden")).toBe("true");

    await pending;
    expect(printed).toHaveLength(1);
  });

  it("takes the frame away once the dialog has closed", async () => {
    recordPrints();
    await printHtml(PAGE);
    expect(frames()).toHaveLength(0);
  });

  it("takes the frame away even when the dialog cannot open", async () => {
    recordPrints({ throws: true });

    // Propagated rather than swallowed: the caller's failure toast is the
    // reader's only way to learn the dialog never appeared.
    await expect(printHtml(PAGE)).rejects.toThrow("no printer");
    expect(document.querySelectorAll("iframe")).toHaveLength(0);
  });
});
