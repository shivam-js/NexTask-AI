import { useTheme } from '../../context/ThemeContext';

export function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`group relative flex h-9 w-[72px] shrink-0 items-center rounded-full border p-1 transition-all duration-500 cursor-pointer ${
        isDark
          ? 'border-indigo-500/40 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 shadow-inner shadow-indigo-950/80'
          : 'border-amber-300/80 bg-gradient-to-r from-sky-200 via-amber-100 to-sky-200 shadow-inner shadow-amber-200/70'
      }`}
    >
      {/* Background celestial details: Stars in dark mode, Sunlight glow in light mode */}
      <span
        className={`pointer-events-none absolute left-2.5 top-2 h-1 w-1 rounded-full bg-indigo-200 transition-opacity duration-500 ${
          isDark ? 'opacity-90 animate-twinkle-1' : 'opacity-0'
        }`}
      />
      <span
        className={`pointer-events-none absolute left-5 bottom-2 h-1.5 w-1.5 rounded-full bg-amber-200/90 transition-opacity duration-500 ${
          isDark ? 'opacity-80 animate-twinkle-2' : 'opacity-0'
        }`}
      />
      <span
        className={`pointer-events-none absolute right-2.5 top-2 h-1.5 w-1.5 rounded-full bg-amber-400/70 blur-[1px] transition-opacity duration-500 ${
          isDark ? 'opacity-0' : 'opacity-80'
        }`}
      />

      {/* Sliding Sun / Moon Orb */}
      <span
        className={`relative flex h-7 w-7 items-center justify-center rounded-full shadow-md transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          isDark
            ? 'translate-x-9 bg-gradient-to-br from-indigo-400 to-slate-800 text-indigo-100 shadow-indigo-500/30'
            : 'translate-x-0 bg-gradient-to-br from-amber-300 via-amber-400 to-orange-400 text-white shadow-amber-500/40'
        }`}
      >
        {/* Sun SVG */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`absolute h-4 w-4 transition-all duration-500 ${
            isDark
              ? 'scale-0 rotate-90 opacity-0'
              : 'scale-100 rotate-0 opacity-100 animate-sun-spin'
          }`}
        >
          <circle cx="12" cy="12" r="4" fill="currentColor" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
        </svg>

        {/* Moon SVG */}
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`absolute h-4 w-4 transition-all duration-500 ${
            isDark
              ? 'scale-100 rotate-0 opacity-100'
              : 'scale-0 -rotate-90 opacity-0'
          }`}
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </span>
    </button>
  );
}
