export function isDevelopmentViewEnabled(): boolean {
  return import.meta.env.VITE_IS_DEVELOPMENT_VIEW_ENABLED === "true";
}
