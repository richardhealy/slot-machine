import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'fs';
import { dirname } from 'path';
import type { CasinoState } from 'engine';

const SAVE_DELAY_MS = 500;

/** Keeps balances and jackpots in one JSON file, so they outlive a restart. */
export function openStore(file: string) {
  const state: CasinoState = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { sessions: {}, jackpots: {} };
  let timer: NodeJS.Timeout | undefined;

  const flush = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = undefined;
    mkdirSync(dirname(file), { recursive: true });
    // Write beside the old file and swap, so a crash cannot leave half a file
    writeFileSync(`${file}.tmp`, JSON.stringify(state));
    renameSync(`${file}.tmp`, file);
  };

  return {
    state,
    /** Saves soon. Many spins in a row become one write. */
    save: () => {
      timer ??= setTimeout(flush, SAVE_DELAY_MS);
    },
    flush,
  };
}
