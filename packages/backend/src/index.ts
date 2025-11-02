import 'dotenv/config';
import { app } from './server.js';
import { env } from './env.js';

const port = Number(env.PORT || 4000);
app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
