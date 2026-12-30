import { CSSProperties } from 'react';
import { THEMES, Theme } from '../themes';

/** One postcard per theme. Each shows the theme's own scene, so new themes need no thumbnail. */
export const ThemePicker = ({ current, onPick }: { current: Theme; onPick: (theme: Theme) => void }) => (
  <nav className="postcards" aria-label="Change scenery">
    {THEMES.map((theme) => (
      <button
        key={theme.id}
        type="button"
        className="postcard"
        aria-pressed={theme === current}
        style={{ '--card-text': theme.colors.signText } as CSSProperties}
        onClick={() => onPick(theme)}
      >
        <theme.Scene />
        <span>{theme.name}</span>
      </button>
    ))}
  </nav>
);
