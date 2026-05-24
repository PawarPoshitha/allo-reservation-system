import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {

  const warehouse1 =
    await prisma.warehouse.create({
      data: {
        name: "Chennai Warehouse",
        location: "Chennai"
      }
    });

  const warehouse2 =
    await prisma.warehouse.create({
      data: {
        name: "Bangalore Warehouse",
        location: "Bangalore"
      }
    });

  const product1 =
    await prisma.product.create({
      data: {
        name: "iPhone 15"
      }
    });

  const product2 =
    await prisma.product.create({
      data: {
        name: "AirPods Pro"
      }
    });

  await prisma.inventory.createMany({
    data: [
      {
        productId: product1.id,
        warehouseId: warehouse1.id,
        totalUnits: 5
      },
      {
        productId: product1.id,
        warehouseId: warehouse2.id,
        totalUnits: 3
      },
      {
        productId: product2.id,
        warehouseId: warehouse1.id,
        totalUnits: 10
      }
    ]
  });

  console.log("Seed successful");
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });