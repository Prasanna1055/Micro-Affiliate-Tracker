const app = require('./src/app');
const { port } = require('./src/config/env');

app.listen(port, () => {
  console.log(`[Tracking Service] Listening on http://localhost:${port}`);
});
