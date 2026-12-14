// App and preview load the theme statically. Legacy standalone hosts can opt in
// through the existing exports without appending another copy of the CSS text.
export const THEME_IMPORT = '@import "/src/ui/SvgIconsAndTheme.css";';

export function ensureThemeLink(doc = globalThis.document) {
  if (!doc?.head || !doc.createElement) return false;
  if (doc.querySelector?.('link[href*="SvgIconsAndTheme.css"]') ||
      doc.getElementById?.('cc-design-system-stylesheet') ||
      doc.defaultView?.getComputedStyle?.(doc.documentElement)?.getPropertyValue('--cc-night')) return true;
  const link = doc.createElement('link');
  link.rel = 'stylesheet';
  link.id = 'cc-design-system-stylesheet';
  link.href = '/src/ui/SvgIconsAndTheme.css';
  doc.head.appendChild(link);
  return true;
}
