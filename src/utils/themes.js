export const APP_THEMES = [
  { id: "navy", label: "Cobalt Blue", color: "#2553c5", soft: "#eff4ff" },
  { id: "emerald", label: "Emerald", color: "#059669", soft: "#d1fae5" },
  { id: "violet", label: "Violet", color: "#6d28d9", soft: "#ede9fe" },
  { id: "rose", label: "Rose", color: "#e11d48", soft: "#ffe4e6" },
  { id: "amber", label: "Amber", color: "#d97706", soft: "#fef3c7" },
];

export function validTheme(value) {
  return APP_THEMES.some((theme) => theme.id === value) ? value : "navy";
}
