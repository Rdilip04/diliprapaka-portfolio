// The colour a phone paints behind the status bar and browser chrome, per theme.
// Both match the `canvas` token (the hero background, which sits under the nav
// at the top of every load): #f4f4f2 in globals.css `@theme`, #14181f in `.dark`.
//
// They are duplicated here because the layout's `viewport` export and the theme
// toggle run outside CSS and cannot read a custom property. Change a canvas
// token and change these with it.
//
// Not `prefers-color-scheme` media variants: the site ignores the OS setting and
// always starts light (see ThemeToggle), so an OS-dark phone would otherwise get
// a dark bar over a light page.
export const THEME_COLOR_LIGHT = "#f4f4f2";
export const THEME_COLOR_DARK = "#14181f";
