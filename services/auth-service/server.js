const app = require('./src/app');
const { port } = require('./src/config/env');

app.listen(port, () => {
  console.log(`[Auth Service] Listening on http://localhost:${port}`);
});
