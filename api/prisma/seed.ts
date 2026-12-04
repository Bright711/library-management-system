import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

await prisma.space.createMany({
  data: [
    {
      name: "Reading Room",
      description: "Quiet space for individual reading",
      capacity: 20,
    },
    {
      name: "Study Room",
      description: "Room for group study sessions",
      capacity: 8,
    },
    {
      name: "Computer Lab",
      description: "Space with computers for research",
      capacity: 15,
    },
  ],
  skipDuplicates: true,
});