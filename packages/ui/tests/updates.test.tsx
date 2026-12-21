/**
 * The updater surface in the settings popover.
 *
 * The Tauri adapter owns the signed plugin calls; these tests pin the part a
 * reader actually touches: a manual check reports the result, an available
 * release can be downloaded with progress, and a failure stays readable instead
 * of leaving the panel stuck.
 */
// @vitest-environment jsdom
import {
  DEFAULT_SETTINGS,
  initI18n,
  resetI18n,
  resetPlatform,
  setPlatform,
  t,
  useSettings,
  useUi,
  type PlatformAdapter,
  type UpdateProgress,
} from "@newmd/core";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SettingsPopover } from "../src/components/SettingsPanel";
import { fakePlatform } from "./helpers/platform";

const AVAILABLE = {
  version: "0.2.0",
  currentVersion: "0.1.0",
  notes: "Faster export.",
};

function platformWith(
  checkForUpdates: NonNullable<PlatformAdapter["checkForUpdates"]>,
  installUpdate?: NonNullable<PlatformAdapter["installUpdate"]>,
): PlatformAdapter {
  return { ...fakePlatform(), checkForUpdates, installUpdate };
}

beforeEach(async () => {
  await initI18n();
  useSettings.setState({ settings: { ...DEFAULT_SETTINGS }, loaded: true });
  useUi.setState({ settingsOpen: true });
});

afterEach(() => {
  cleanup();
  resetI18n();
  resetPlatform();
});

describe("the settings panel's update section", () => {
  it("stays out of browser mode, which has no updater", () => {
    setPlatform(fakePlatform());
    render(<SettingsPopover />);

    expect(screen.queryByRole("button", { name: t("updates.check") })).toBeNull();
  });

  it("reports when the endpoint has no newer release", async () => {
    const checkForUpdates = vi.fn(async () => null);
    setPlatform(platformWith(checkForUpdates, vi.fn()));
    render(<SettingsPopover />);

    fireEvent.click(screen.getByRole("button", { name: t("updates.check") }));

    expect(await screen.findByText(t("updates.upToDate"))).toBeTruthy();
    expect(checkForUpdates).toHaveBeenCalledTimes(1);
  });

  it("shows an available release and its notes", async () => {
    setPlatform(platformWith(async () => AVAILABLE, vi.fn()));
    render(<SettingsPopover />);

    fireEvent.click(screen.getByRole("button", { name: t("updates.check") }));

    expect(await screen.findByText(t("updates.available", { version: "0.2.0" }))).toBeTruthy();
    expect(screen.getByText("Faster export.")).toBeTruthy();
    expect(screen.getByRole("button", { name: t("updates.install") })).toBeTruthy();
  });

  it("passes download progress through and enters the install stage", async () => {
    let report!: (progress: UpdateProgress) => void;
    let finish!: () => void;
    const installUpdate = vi.fn((onProgress: (progress: UpdateProgress) => void) => {
      report = onProgress;
      return new Promise<void>((resolve) => {
        finish = resolve;
      });
    });
    setPlatform(platformWith(async () => AVAILABLE, installUpdate));
    render(<SettingsPopover />);

    fireEvent.click(screen.getByRole("button", { name: t("updates.check") }));
    await screen.findByRole("button", { name: t("updates.install") });
    fireEvent.click(screen.getByRole("button", { name: t("updates.install") }));

    await waitFor(() => expect(installUpdate).toHaveBeenCalledTimes(1));
    expect(screen.getByText(t("updates.downloadingUnknown", { version: "0.2.0" }))).toBeTruthy();
    expect(screen.queryByRole("button", { name: t("updates.install") })).toBeNull();

    await act(async () => {
      report({ stage: "downloading", downloadedBytes: 40, totalBytes: 100 });
    });
    expect(
      screen.getByText(t("updates.downloading", { version: "0.2.0", percent: 40 })),
    ).toBeTruthy();

    await act(async () => {
      report({ stage: "installing" });
    });
    expect(screen.getByText(t("updates.installing", { version: "0.2.0" }))).toBeTruthy();

    await act(async () => {
      finish();
      await Promise.resolve();
    });
    expect(installUpdate).toHaveBeenCalledTimes(1);
  });

  it("keeps a failed check readable and lets the reader retry", async () => {
    let attempts = 0;
    const checkForUpdates = vi.fn(async () => {
      attempts += 1;
      if (attempts === 1) throw new Error("offline");
      return null;
    });
    setPlatform(platformWith(checkForUpdates, vi.fn()));
    render(<SettingsPopover />);

    fireEvent.click(screen.getByRole("button", { name: t("updates.check") }));
    expect(await screen.findByText(t("updates.failed", { message: "offline" }))).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: t("updates.check") }));
    expect(await screen.findByText(t("updates.upToDate"))).toBeTruthy();
    expect(checkForUpdates).toHaveBeenCalledTimes(2);
  });
});
