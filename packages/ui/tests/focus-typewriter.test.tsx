/**
 * The focus and typewriter switches (ADR-0005 §2.12).
 *
 * The engines prove the modes reach them (`packages/core`); what is untested
 * there is the other end — that a reader can turn them on from the settings
 * panel or with the function keys Typora readers already have, that both are
 * remembered settings rather than view state, and that the shortcut works
 * without a modifier. That last one is the part with a trap in it: the global
 * dispatcher used to ignore every chord without Mod, so F8 would have been a
 * binding that could be set and never fired.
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
} from "@newmd/core";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SettingsPopover } from "../src/components/SettingsPanel";
import { useHotkeys } from "../src/hooks/useAppHooks";
import { fakePlatform } from "./helpers/platform";

beforeEach(async () => {
  await initI18n();
  setPlatform(fakePlatform());
  useSettings.setState({ settings: { ...DEFAULT_SETTINGS }, loaded: true });
  useUi.setState({ settingsOpen: true });
});

afterEach(() => {
  cleanup();
  resetI18n();
  resetPlatform();
});

describe("the settings panel's focus switches", () => {
  it("turns focus mode on and off", async () => {
    render(<SettingsPopover />);

    const toggle = screen.getByLabelText(t("settings.focusMode"));
    expect((toggle as HTMLInputElement).checked).toBe(false);

    await act(async () => {
      fireEvent.click(toggle);
    });
    expect(useSettings.getState().settings.focusMode).toBe(true);

    await act(async () => {
      fireEvent.click(toggle);
    });
    expect(useSettings.getState().settings.focusMode).toBe(false);
  });

  it("turns typewriter mode on and off", async () => {
    render(<SettingsPopover />);

    const toggle = screen.getByLabelText(t("settings.typewriterMode"));
    await act(async () => {
      fireEvent.click(toggle);
    });
    expect(useSettings.getState().settings.typewriterMode).toBe(true);
  });
});

describe("the function keys", () => {
  it("flip focus mode on F8, with no modifier held", async () => {
    function Rig() {
      useHotkeys();
      return null;
    }
    render(<Rig />);

    await act(async () => {
      fireEvent.keyDown(document.body, {
        key: "F8",
        ctrlKey: false,
        shiftKey: false,
        altKey: false,
        metaKey: false,
      });
    });
    expect(useSettings.getState().settings.focusMode).toBe(true);

    await act(async () => {
      fireEvent.keyDown(document.body, {
        key: "F8",
        ctrlKey: false,
        shiftKey: false,
        altKey: false,
        metaKey: false,
      });
    });
    expect(useSettings.getState().settings.focusMode).toBe(false);
  });

  it("flip typewriter mode on F9", async () => {
    function Rig() {
      useHotkeys();
      return null;
    }
    render(<Rig />);

    await act(async () => {
      fireEvent.keyDown(document.body, {
        key: "F9",
        ctrlKey: false,
        shiftKey: false,
        altKey: false,
        metaKey: false,
      });
    });
    expect(useSettings.getState().settings.typewriterMode).toBe(true);
  });
});
