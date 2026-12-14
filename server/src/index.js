import { createApp } from "./app.js";
import { config } from "./config.js";

createApp().server.listen(config.port, () => {
  console.log(`API and sockets on http://localhost:${config.port}`);
});
