import { CSSProperties, useEffect, useState } from 'react';
import SlotMachine from './components/SlotMachine';
import { SymbolSprite } from './components/SymbolArt';
import { ThemePicker } from './components/ThemePicker';
import { THEMES, Theme } from './themes';

const STORAGE_KEY = 'slot-machine-theme';

function savedTheme(): Theme {
  try {
    const id = localStorage.getItem(STORAGE_KEY);
    return THEMES.find((t) => t.id === id) ?? THEMES[0];
  } catch {
    return THEMES[0]; // Storage can be blocked; the default theme still works
  }
}

const cssVariables = (theme: Theme) =>
  Object.fromEntries(
    Object.entries(theme.colors).map(([key, value]) => [`--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, value]),
  ) as CSSProperties;

const App = () => {
  const [theme, setTheme] = useState(savedTheme);

  useEffect(() => {
    document.body.style.backgroundColor = theme.colors.backdrop;
    try {
      localStorage.setItem(STORAGE_KEY, theme.id);
    } catch {
      // Not remembered this time
    }
  }, [theme]);

  return (
    <main className="stage" style={cssVariables(theme)}>
      <h1 className="visually-hidden">{theme.name} slot machine</h1>
      <SymbolSprite />
      <div className="scene" key={theme.id}><theme.Scene /></div>
      <SlotMachine theme={theme} />
      {THEMES.length > 1 && <ThemePicker current={theme} onPick={setTheme} />}
    </main>
  );
};

export default App;
