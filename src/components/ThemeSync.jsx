import { useEffect } from "react";
import { useAppData } from "../data/AppDataProvider";
import { validTheme } from "../utils/themes";
import { applyColorMode, getColorMode } from "../utils/colorMode";

export default function ThemeSync() {
  const { settings } = useAppData();
  const selected = settings.find((setting) => setting.key === "theme")?.value;

  useEffect(() => {
    document.documentElement.dataset.theme = validTheme(selected);
  }, [selected]);

  useEffect(() => {
    applyColorMode(getColorMode());
  }, []);

  return null;
}
