export interface HotkeyEventInput {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  shiftKey: boolean
  altKey: boolean
}

export const matchesHotkeyCombo = (
  event: HotkeyEventInput,
  combo: string,
): boolean => {
  const normalized = combo.trim().toLowerCase()
  if (!normalized) return false

  let targetKey = ""
  let modifierTokens: string[] = []

  if (normalized === "+") {
    targetKey = "+"
  } else if (normalized.endsWith("++")) {
    targetKey = "+"
    modifierTokens = normalized.slice(0, -2).split("+").filter(Boolean)
  } else {
    const parts = normalized.split("+")
    targetKey = parts[parts.length - 1] ?? ""
    modifierTokens = parts.slice(0, -1)
  }

  if (!targetKey || event.key.toLowerCase() !== targetKey) {
    return false
  }

  const wantsCtrl = modifierTokens.includes("ctrl")
  const wantsMeta =
    modifierTokens.includes("cmd") || modifierTokens.includes("meta")
  const wantsMod = modifierTokens.includes("mod")
  const wantsShift = modifierTokens.includes("shift")
  const wantsAlt = modifierTokens.includes("alt")

  if (wantsShift !== event.shiftKey) return false
  if (wantsAlt !== event.altKey) return false

  if (wantsMod) {
    if (!event.ctrlKey && !event.metaKey) return false
    if (wantsCtrl && !event.ctrlKey) return false
    if (wantsMeta && !event.metaKey) return false
    return true
  }

  if (wantsCtrl !== event.ctrlKey) return false
  if (wantsMeta !== event.metaKey) return false

  return true
}
