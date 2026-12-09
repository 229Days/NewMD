/**
 * The spellcheck switch (ADR-0005 §2.13).
 *
 * The pathway has existed since M2 — `setSpellcheck` on the handle, both
 * engines, the contract test — with nothing in the settings panel to call it.
 * This file is about the missing end: a switch that writes the setting, and the
 * sentence next to it that keeps the app honest about what the switch does.
 * The engines themselves are `tests/handle-contract.test.ts`'s business.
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

describe("the spellcheck switch", () => {
  it("is on by default and turns the setting off", async () => {
    render(<SettingsPopover />);

    const toggle = screen.getByLabelText(t("settings.spellcheck")) as HTMLInputElement;
    expect(toggle.checked).toBe(true);

    await act(async () => {
      fireEvent.click(toggle);
    });
    expect(useSettings.getState().settings.spellcheck).toBe(false);
  });

  it("says what the system dictionary can and cannot do", () => {
    render(<SettingsPopover />);

    // ADR-0005 §2.13: no custom word list, so the switch is only as good as
    // the platform's dictionary — and saying so is part of the decision.
    expect(screen.getByText(t("settings.spellcheckHint"))).toBeTruthy();
  });
});
