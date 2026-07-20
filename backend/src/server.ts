import dotenv from 'dotenv';
import { createApp } from './app';
import { validateRuntimeEnv } from './config/env';

dotenv.config();

validateRuntimeEnv();

const app = createApp();
const port = Number(process.env.PORT || 4000);

app.listen(port, () => {
  console.log(`KSP backend listening on port ${port}`);
});
