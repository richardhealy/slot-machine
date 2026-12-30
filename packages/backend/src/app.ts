import fastify, { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { randomBytes, randomInt } from 'crypto';
import { Casino, CasinoError, GAMES, SpinRequest } from 'engine';
import { openStore } from './store';

const COOKIE = 'slot_session';
const COOKIE_AGE_S = 60 * 24 * 60 * 60;

/** Builds the server around the shared casino in the engine package. */
export function buildApp({ dataFile, logger = true }: { dataFile: string; logger?: boolean }): FastifyInstance {
  const app = fastify({ logger });
  const store = openStore(dataFile);
  const casino = new Casino(GAMES, (max) => randomInt(max), store.state);

  // Players are told apart by a random cookie that scripts on the page cannot read.
  // They get it on their first spin, so people who only look leave nothing behind.
  const known = (request: FastifyRequest): string | undefined => {
    const id = new RegExp(`(?:^|;\\s*)${COOKIE}=([\\w-]+)`).exec(request.headers.cookie ?? '')?.[1];
    return id && casino.has(id) ? id : undefined;
  };
  const player = (request: FastifyRequest, reply: FastifyReply): string => {
    const current = known(request);
    if (current) return current;
    const id = randomBytes(24).toString('base64url');
    reply.header('Set-Cookie', `${COOKIE}=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${COOKIE_AGE_S}`);
    return id;
  };

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof CasinoError) return reply.code(400).send({ error: error.message, code: error.code });
    if (error.statusCode && error.statusCode < 500) return reply.code(error.statusCode).send({ error: 'That request could not be read.', code: 'bad-request' });
    request.log.error(error);
    return reply.code(500).send({ error: 'Something went wrong.', code: 'server-error' });
  });

  // Balance, session totals and jackpots
  app.get('/api/player', async (request) => casino.view(known(request) ?? ''));

  // Jackpots alone, for showing them grow as other people play
  app.get('/api/jackpots', async () => casino.state.jackpots);

  // One paid spin. The answer holds everything that happens, bonuses included.
  app.post<{ Body: Partial<SpinRequest> | null }>('/api/spin', async (request, reply) => {
    const { game, bet, tricks } = request.body ?? {};
    const spin = { game: String(game), bet: bet as number, tricks: tricks === true };
    const result = casino.spin(player(request, reply), spin);
    store.save();
    return result;
  });

  // Starts a player over once they cannot afford any bet
  app.post('/api/refill', async (request) => {
    const view = casino.refill(known(request) ?? '');
    store.save();
    return view;
  });

  app.addHook('onClose', async () => store.flush());
  return app;
}
