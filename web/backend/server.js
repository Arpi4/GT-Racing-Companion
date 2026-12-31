import { createApp } from "./app.js";

const port = Number(process.env.PORT || 3001);

createApp()
  .then((app) => {
    app.listen(port, () => {
      console.log(`API szerver fut: http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Nem sikerült indítani a backend szervert:", error);
    process.exit(1);
  });
