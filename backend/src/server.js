import app from './app.js';
import { env } from './config/env.js';

app.listen(env.port, () => {
  console.log(`KisanIQ API server running at http://localhost:${env.port}`);
});
