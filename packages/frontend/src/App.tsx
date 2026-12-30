import { GAMES } from 'engine';
import { CSSProperties, useEffect, useRef, useState } from 'react';
import { Board } from './components/Board';
import { Menu } from './components/Menu';
import type { ReelHandle } from './components/Reel';
import { Rules } from './components/Rules';
import SlotMachine from './components/SlotMachine';
import { SymbolSprite } from './components/SymbolArt';
import { ThemePicker } from './components/ThemePicker';
import { TrickCard } from './components/TrickCard';
import { Layout, layoutOf } from './game/layout';
import { sound } from './game/sound';
import { useSlotMachine } from './game/useSlotMachine';
import { THEMES, Theme } from './themes';

/** State that is remembered on this device. */
function useSaved(key: string, fallback: string): [string, (value: string) => void] {
  const name = `slot-machine-${key}`;
  const [value, setValue] = useState(() => {
    try {
      return localStorage.getItem(name) ?? fallback;
    } catch {
      return fallback; // Storage can be blocked; the default still works
    }
  });
  const save = (next: string) => {
    setValue(next);
    try {
      localStorage.setItem(name, next);
    } catch {
      // Not remembered this time
    }
  };
  return [value, save];
}

const cssVariables = (theme: Theme, layout: Layout) =>
  ({
    ...Object.fromEntries(Object.entries(theme.colors).map(([key, value]) => [`--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, value])),
    '--reel': layout.reel, '--gap': layout.gap, '--window': layout.window, '--extra': layout.extra, '--shift': layout.shift,
  }) as CSSProperties;

const App = () => {
  const [themeId, setThemeId] = useSaved('theme', THEMES[0].id);
  const [gameId, setGameId] = useSaved('game', GAMES[0].id);
  const [soundSetting, setSoundSetting] = useSaved('sound', 'on');
  const [trickSetting, setTrickSetting] = useSaved('tricks', 'off');
  const [rulesOpen, setRulesOpen] = useState(false);

  const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];
  const def = GAMES.find((g) => g.id === gameId) ?? GAMES[0];
  const soundOn = soundSetting === 'on';
  const tricks = trickSetting === 'on';

  const reels = useRef<(ReelHandle | null)[]>([]);
  const game = useSlotMachine(def, reels, tricks);

  useEffect(() => {
    document.body.style.backgroundColor = theme.colors.backdrop;
  }, [theme]);
  useEffect(() => sound.setMuted(!soundOn), [soundOn]);

  return (
    <main className="stage" style={cssVariables(theme, layoutOf(def))}>
      <h1 className="visually-hidden">{theme.name} slot machine</h1>
      <SymbolSprite />
      <div className="scene" key={theme.id}><theme.Scene bonus={game.bonus !== null} /></div>
      <Menu
        def={def}
        busy={game.spinning}
        soundOn={soundOn}
        tricks={tricks}
        onGame={(next) => {
          game.reset();
          setGameId(next.id);
        }}
        onRules={() => setRulesOpen(true)}
        onBoard={() => game.practise('board')}
        onSound={() => setSoundSetting(soundOn ? 'off' : 'on')}
        onTricks={() => setTrickSetting(tricks ? 'off' : 'on')}
      />
      <SlotMachine def={def} theme={theme} game={game} reels={reels} />
      {tricks && <TrickCard log={game.log} />}
      {THEMES.length > 1 && <ThemePicker current={theme} onPick={(t) => setThemeId(t.id)} />}
      <Rules
        def={def}
        bet={game.bet}
        player={game.player}
        open={rulesOpen}
        busy={game.spinning}
        onClose={() => setRulesOpen(false)}
        onTry={(bonus) => {
          setRulesOpen(false);
          void game.practise(bonus);
        }}
      />
      {game.board && (
        <Board
          def={def}
          theme={theme}
          board={game.board}
          bet={game.bet}
          pots={game.pots}
          practice={game.practice}
          soundOn={soundOn}
          onRoll={game.roll}
          onSkip={game.skip}
          onSound={() => setSoundSetting(soundOn ? 'off' : 'on')}
        />
      )}
    </main>
  );
};

export default App;
