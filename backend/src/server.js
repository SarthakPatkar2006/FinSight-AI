import app from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";

async function startServer() {
  await prisma.$connect();

  app.listen(env.port, () => {
    console.log(`FinSight API running at http://localhost:${env.port}`);
  });
}

startServer().catch(async (error) => {
  console.error("Failed to start API:", error);
  await prisma.$disconnect();
  process.exit(1);
});