import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {

  const inventories =
    await prisma.inventory.findMany({
      include: {
        product: true,
        warehouse: true
      }
    });

  return NextResponse.json(

    inventories.map((item) => ({

      inventoryId: item.id,

      productName:
        item.product.name,

      warehouseName:
        item.warehouse.name,

      totalUnits:
        item.totalUnits,

      reservedUnits:
        item.reservedUnits,

      available:
        item.totalUnits -
        item.reservedUnits

    }))
  );
}