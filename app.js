const express = require('express');
const { createApiRouter } = require('./routes/api');

function createApp(options = {}) {
  const app = express();
  app.use(express.json());
  app.get('/', (_request, response) => {
    response.json({ message: 'Mergington High School API', api: '/api' });
  });
  app.use('/api', createApiRouter(options.activities));
  app.use((_request, response) => {
    response.status(404).json({ error: 'Not found' });
  });
  return app;
}

const app = createApp();

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`API server listening on port ${port}`);
  });
}

module.exports = { app, createApp };
