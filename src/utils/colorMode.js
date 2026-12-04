import { useEffect, useState } from "react";

const STORAGE_KEY = "wd-color-mode";
const EVENT_NAME = "wd-color-mode-change";

export function getColorMode() {
  if (typeof window === "undefined") return "light";
  try {
    return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function applyColorMode(mode) {
  const next = mode === "dark" ? "dark" : "light";
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", next === "dark");
    document.documentElement.style.colorScheme = next;
  }
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
  }
  return next;
}

export function toggleColorMode() {
  return applyColorMode(getColorMode() === "dark" ? "light" : "dark");
}

export function useColorMode() {
  const [mode, setMode] = useState(getColorMode);

  useEffect(() => {
    function handleChange(event) {
      if (event?.detail) {
        setMode(event.detail);
      } else {
        setMode(getColorMode());
      }
    }

    function handleStorage(event) {
      if (event.key === STORAGE_KEY) {
        const next = getColorMode();
        applyColorMode(next);
        setMode(next);
      }
    }

    window.addEventListener(EVENT_NAME, handleChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, handleChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return [mode, applyColorMode, toggleColorMode];
}
