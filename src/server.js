const app = require('./app');
const env = require('./config/env');
const { db, initSchema } = require('./config/database');
const { seed } = require('./database/seed');

// Ensure schema exists and seed sample data on first run if database is empty.
initSchema();
const movieCount = db.prepare('SELECT COUNT(*) AS count FROM movies').get().count;
if (movieCount === 0) {
  console.log('Empty database detected — running initial seed...');
  seed();
}

const server = app.listen(env.port, () => {
  console.log(`Relax Cinema API listening on http://localhost:${env.port}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);