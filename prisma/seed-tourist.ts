import { PrismaClient } from "@prisma/client";
import { seedAsakusaTourismData } from "./seed-tourist-data";

const prisma = new PrismaClient();

seedAsakusaTourismData(prisma)
  .then(() => console.log("Tourist guide seed completed successfully!"))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
