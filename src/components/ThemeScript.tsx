/**
 * Inline script that runs BEFORE React hydrates. Prevents the flash of
 * unstyled content (FOUC) when the user has a stored theme preference.
 * Must be kept tiny and free of imports.
 */
const SCRIPT = `(() => {
  try {
    var t = localStorage.getItem('sstu-theme');
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();`;

export default function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
