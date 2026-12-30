import type { TrickLog } from '../game/useSlotMachine';

const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);

/** Gives the casino tricks away: what the machine just did, and how often it has done it. */
export const TrickCard = ({ log }: { log: TrickLog }) => (
  <aside className={log.latest ? 'trick-card caught' : 'trick-card'} aria-label="Casino tricks">
    <h2>{log.latest ? 'You’ve been played' : 'Casino tricks are on'}</h2>
    <p role="status">{log.latest ?? 'The machine now cheers for small losses and stages near misses, like the real ones do. This card tells you when.'}</p>
    <dl>
      <div><dt>Losses played as wins</dt><dd aria-label={times(log.dressedUp)}>{log.dressedUp}</dd></div>
      <div><dt>Near misses staged</dt><dd aria-label={times(log.staged)}>{log.staged}</dd></div>
    </dl>
  </aside>
);
