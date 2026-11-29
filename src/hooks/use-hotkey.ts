import { useEffect, useRef } from "react"
import { matchesHotkeyCombo } from "../lib/matches-hotkey-combo"

interface UseHotkeyOptions {
  enabled?: boolean
  preventDefault?: boolean
}

export function useHotkey(
  combo: string,
  ...rest: [callback: () => void, options?: UseHotkeyOptions]
) {
  const [callback, options = {}] = rest
  const { enabled = true, preventDefault = true } = options
  const callbackRef = useRef(callback)
  callbackRef.current = callback

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return

    const listener: EventListenerObject = {
      handleEvent: (rawEvent: Event) => {
        if (!(rawEvent instanceof KeyboardEvent)) return
        if (matchesHotkeyCombo(rawEvent, combo)) {
          if (preventDefault) rawEvent.preventDefault()
          callbackRef.current()
        }
      },
    }

    window.addEventListener("keydown", listener)
    return () => window.removeEventListener("keydown", listener)
  }, [combo, enabled, preventDefault])
}
