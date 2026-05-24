import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest
) {

  const body = await req.json();

  const {
    inventoryId,
    quantity
  } = body;

  try {

    const result =
      await prisma.$transaction(
        async (tx) => {

          await tx.$executeRaw`
            SELECT * FROM "Inventory"
            WHERE id = ${inventoryId}
            FOR UPDATE
          `;

          const inventory =
            await tx.inventory.findUnique({
              where: {
                id: inventoryId
              }
            });

          if (!inventory) {
            throw new Error(
              "Inventory not found"
            );
          }

          const available =
            inventory.totalUnits -
            inventory.reservedUnits;

          if (available < quantity) {

            return {
              error:
                "Insufficient stock"
            };
          }

          await tx.inventory.update({
            where: {
              id: inventoryId
            },
            data: {
              reservedUnits: {
                increment: quantity
              }
            }
          });

          const reservation =
            await tx.reservation.create({
              data: {
                inventoryId,
                quantity,
                expiresAt:
                  new Date(
                    Date.now() +
                    30* 1000
                  )
              }
            });

          return reservation;
        }
      );

    if ("error" in result) {

      return NextResponse.json(
        {
          message:
            result.error
        },
        {
          status: 409
        }
      );
    }

    return NextResponse.json(result);

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      {
        message:
          "Server Error"
      },
      {
        status: 500
      }
    );
  }
}