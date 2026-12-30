import { GAMES, GameDefinition } from 'engine';

interface MenuProps {
  def: GameDefinition;
  busy: boolean;
  soundOn: boolean;
  tricks: boolean;
  onGame: (def: GameDefinition) => void;
  onRules: () => void;
  onBoard: () => void;
  onSound: () => void;
  onTricks: () => void;
}

/** Game choice, pay table, a practice trip on the board, casino tricks and sound. */
export const Menu = ({ def, busy, soundOn, tricks, onGame, onRules, onBoard, onSound, onTricks }: MenuProps) => (
  <nav className="menu" aria-label="Game options">
    {GAMES.length > 1 && (
      <div className="menu-games" role="group" aria-label="Machine">
        {GAMES.map((g) => (
          <button key={g.id} type="button" aria-pressed={g === def} disabled={busy && g !== def} onClick={() => g !== def && onGame(g)}>{g.name}</button>
        ))}
      </div>
    )}
    <button type="button" onClick={onRules}>Pays and odds</button>
    {def.board && <button type="button" disabled={busy} onClick={onBoard}>Try the board</button>}
    <button type="button" role="switch" aria-checked={tricks} disabled={busy} onClick={onTricks}>
      Casino tricks <b aria-hidden="true">{tricks ? 'on' : 'off'}</b>
    </button>
    <button type="button" role="switch" aria-checked={soundOn} onClick={onSound}>
      Sound <b aria-hidden="true">{soundOn ? 'on' : 'off'}</b>
    </button>
  </nav>
);
