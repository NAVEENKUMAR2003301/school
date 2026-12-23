import "dotenv/config";
import { connectDB } from "./config/db.js";
import app from "./app.js";
import { bootstrap } from "./data/bootstrap.js";

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  await bootstrap();
  app.listen(PORT, () => console.log(`🚀 API on http://localhost:${PORT}`));
})();
