'use client';

export default function ThemeToggle({
  theme,
  setTheme
}: {
  theme: 'light' | 'dark';
  setTheme: (t: 'light' | 'dark') => void;
}) {
  const isDark = theme === 'dark';

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        width: '80px',
        height: '40px',
        borderRadius: '999px',
        border: 'none',
        cursor: 'pointer',
        // Grey in light, dark navy in dark
        background: isDark ? '#1a222e' : '#d1d5db',
        boxShadow: isDark
          ? 'inset 3px 3px 8px #0d171c, inset -3px -3px 8px #272744'
          : 'inset 2px 2px 6px #b0b4bc, inset -2px -2px 6px #f0f2f4',
        padding: '4px',
        transition: 'all 0.3s ease',
      }}
    >
      {/* Sun icon — LEFT side */}
      <span style={{
        position: 'absolute',
        left: '10px',
        display: 'flex',
        opacity: isDark ? 0.25 : 0,
        transition: 'opacity 0.3s ease',
      }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="12" cy="12" r="4"/>
          <line x1="12" y1="1" x2="12" y2="5"/>
          <line x1="12" y1="19" x2="12" y2="23"/>
          <line x1="1" y1="12" x2="5" y2="12"/>
          <line x1="19" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="4.22" x2="7.05" y2="7.05"/>
          <line x1="16.95" y1="16.95" x2="19.78" y2="19.78"/>
          <line x1="19.78" y1="4.22" x2="16.95" y2="7.05"/>
          <line x1="7.05" y1="16.95" x2="4.22" y2="19.78"/>
        </svg>
      </span>

      {/* Sliding knob */}
      <span style={{
        position: 'absolute',
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        // Yellow in light mode, dark in dark mode
        background: isDark ? '#1c71aa' : '#f59e0b',
        boxShadow: isDark
          ? '3px 3px 8px #0a0a1a, -2px -2px 6px #2a2a50'
          : '2px 2px 6px #c47d06, -1px -1px 4px #fcd34d',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'left 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.3s ease',
        left: isDark ? '44px' : '4px',
      }}>
        {/* Moon — dark mode */}
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="white"
          style={{
            position: 'absolute',
            opacity: isDark ? 1 : 0,
            transition: 'opacity 0.3s ease',
          }}
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>

        {/* Sun — light mode (white icon on yellow knob) */}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          style={{
            position: 'absolute',
            opacity: isDark ? 0 : 1,
            transition: 'opacity 0.3s ease',
          }}
        >
          <circle cx="12" cy="12" r="4" fill="white"/>
          <line x1="12" y1="1" x2="12" y2="5"/>
          <line x1="12" y1="19" x2="12" y2="23"/>
          <line x1="1" y1="12" x2="5" y2="12"/>
          <line x1="19" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="4.22" x2="7.05" y2="7.05"/>
          <line x1="16.95" y1="16.95" x2="19.78" y2="19.78"/>
          <line x1="19.78" y1="4.22" x2="16.95" y2="7.05"/>
          <line x1="7.05" y1="16.95" x2="4.22" y2="19.78"/>
        </svg>
      </span>

      {/* Moon icon — RIGHT side */}
      <span style={{
        position: 'absolute',
        right: '10px',
        display: 'flex',
        opacity: isDark ? 0.0 : 0.3,
        transition: 'opacity 0.3s ease',
      }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={isDark ? 'white' : '#6b7280'}>
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      </span>
    </button>
  );
}