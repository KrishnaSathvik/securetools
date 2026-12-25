import { Moon, Sun } from 'lucide-react';

/** Same key as the script in index.html that sets the theme before the first paint. */
export const THEME_KEY = 'securetools-ui-theme';

/** Dark is the default. The `light` class on <html> switches the colors in index.css. */
export const ThemeToggle = () => {
  const toggle = () => {
    const light = document.documentElement.classList.toggle('light');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#ffffff' : '#000000');
    try {
      localStorage.setItem(THEME_KEY, light ? 'light' : 'dark');
    } catch {
      // Storage can be blocked. The theme then lasts until the page is closed.
    }
  };

  return (
    <button type="button" onClick={toggle} className="btn btn-quiet w-9 px-0" aria-label="Switch between light and dark">
      <Sun className="h-[1.125rem] w-[1.125rem] [.light_&]:hidden" aria-hidden="true" />
      <Moon className="hidden h-[1.125rem] w-[1.125rem] [.light_&]:block" aria-hidden="true" />
    </button>
  );
};
