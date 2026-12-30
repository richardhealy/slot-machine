import { join } from 'path';
import { buildApp } from './app';

const app = buildApp({ dataFile: process.env.DATA_FILE ?? join(__dirname, '../data/casino.json') });

// Save the last few spins before the process goes away
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    app.close().finally(() => process.exit(0));
  });
}

app.listen({ port: Number(process.env.PORT ?? 3000), host: '0.0.0.0' }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
