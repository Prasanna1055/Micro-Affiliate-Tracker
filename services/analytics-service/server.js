const app = require('./src/app');
const { port } = require('./src/config/env');

app.listen(port, () => {
  console.log(`[Analytics Service] Listening on http://localhost:${port}`);
});
