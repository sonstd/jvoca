"use client";

import { useEffect, useEffectEvent } from "react";

/** Page-wide keyboard shortcuts, keyed by KeyboardEvent.key. */
export function useShortcuts(shortcuts: Record<string, () => void>) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const action = shortcuts[event.key];
    if (!action || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (document.querySelector("dialog[open]")) return;
    // Space already activates a focused button or link.
    if (event.key === " " && (event.target as Element).closest("a, button")) return;
    event.preventDefault();
    action();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}
