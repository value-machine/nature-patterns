/**
 * Shared layout class names (Tailwind) for app views.
 * Toolbar height comes from the `--app-toolbar-height` token in `src/index.css`.
 */

/** Full viewport column below the app toolbar (shell layouts). */
export const appViewportClassName =
  "box-border flex max-h-[calc(100dvh-var(--app-toolbar-height))] min-h-[calc(100dvh-var(--app-toolbar-height))] flex-col overflow-hidden";

/** Scrollable centered content inside `appViewportClassName`. */
export const appScrollContentClassName =
  "flex min-h-0 w-full flex-1 flex-col items-center overflow-x-hidden overflow-y-auto px-4 py-1 sm:px-6 sm:py-3";
