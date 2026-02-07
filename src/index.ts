import { createApp } from "./app";
import { env } from "./config";

const app = createApp();

app.listen(env.port, () => {
  console.log(`SecureAuth API listening on ${env.port}`);
});
