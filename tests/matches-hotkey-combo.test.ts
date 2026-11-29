import { expect, test } from "bun:test"
import { matchesHotkeyCombo } from "../src/lib/matches-hotkey-combo"

test("matchesHotkeyCombo rejects unrequested modifiers and supports literal '+' hotkeys", () => {
  const ctrlShiftTab = {
    key: "Tab",
    ctrlKey: true,
    metaKey: false,
    shiftKey: true,
    altKey: false,
  }
  expect(matchesHotkeyCombo(ctrlShiftTab, "ctrl+tab")).toBe(false)
  expect(matchesHotkeyCombo(ctrlShiftTab, "ctrl+shift+tab")).toBe(true)

  const ctrlShiftP = {
    key: "P",
    ctrlKey: true,
    metaKey: false,
    shiftKey: true,
    altKey: false,
  }
  expect(matchesHotkeyCombo(ctrlShiftP, "mod+p")).toBe(false)
  expect(
    matchesHotkeyCombo(
      {
        key: "p",
        ctrlKey: true,
        metaKey: false,
        shiftKey: false,
        altKey: false,
      },
      "mod+p",
    ),
  ).toBe(true)
  expect(
    matchesHotkeyCombo(
      {
        key: "p",
        ctrlKey: false,
        metaKey: true,
        shiftKey: false,
        altKey: false,
      },
      "mod+p",
    ),
  ).toBe(true)

  expect(
    matchesHotkeyCombo(
      {
        key: "Escape",
        ctrlKey: false,
        metaKey: false,
        shiftKey: true,
        altKey: false,
      },
      "escape",
    ),
  ).toBe(false)
  expect(
    matchesHotkeyCombo(
      {
        key: "Escape",
        ctrlKey: false,
        metaKey: false,
        shiftKey: false,
        altKey: false,
      },
      "escape",
    ),
  ).toBe(true)

  expect(
    matchesHotkeyCombo(
      {
        key: "+",
        ctrlKey: true,
        metaKey: false,
        shiftKey: true,
        altKey: false,
      },
      "mod+shift++",
    ),
  ).toBe(true)
})
