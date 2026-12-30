import { Casino, GAMES, Jackpots, PlayerView, Round, SpinRequest } from 'engine';

export interface CasinoApi {
  player(): Promise<PlayerView>;
  jackpots(): Promise<Jackpots>;
  spin(request: SpinRequest): Promise<{ round: Round; player: PlayerView }>;
  refill(): Promise<PlayerView>;
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`/api/${path}`);
  if (!response.ok) throw new Error(`${path} failed (${response.status})`);
  return response.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`/api/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${path} failed (${response.status})`);
  return response.json();
}

const server: CasinoApi = {
  player: () => get('player'),
  jackpots: () => get('jackpots'),
  spin: (request) => post('spin', request),
  refill: () => post('refill', {}),
};

/** The same casino code running in the page, for a demo that needs no server. Nothing is saved. */
function inPage(): CasinoApi {
  const random = (max: number) => {
    const limit = 2 ** 32 - (2 ** 32 % max); // Draw again above this, so every value stays equally likely
    const draw = new Uint32Array(1);
    do crypto.getRandomValues(draw);
    while (draw[0] >= limit);
    return draw[0] % max;
  };
  const casino = new Casino(GAMES, random);
  const copy = <T,>(value: T): T => JSON.parse(JSON.stringify(value));
  return {
    player: async () => copy(casino.view('you')),
    jackpots: async () => copy(casino.state.jackpots),
    spin: async (request) => copy(casino.spin('you', request)),
    refill: async () => copy(casino.refill('you')),
  };
}

export const api: CasinoApi = import.meta.env.MODE === 'demo' ? inPage() : server;
