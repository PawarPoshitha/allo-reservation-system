import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {

  const expiredReservations =
    await prisma.reservation.findMany({
      where: {
        status: "PENDING",
        expiresAt: {
          lt: new Date()
        }
      }
    });

  for (const reservation of expiredReservations) {

    await prisma.$transaction(
      async (tx) => {

        await tx.inventory.update({
          where: {
            id:
              reservation.inventoryId
          },
          data: {
            reservedUnits: {
              decrement:
                reservation.quantity
            }
          }
        });

        await tx.reservation.update({
          where: {
            id: reservation.id
          },
          data: {
            status: "RELEASED"
          }
        });
      }
    );
  }

  return NextResponse.json({
    cleaned:
      expiredReservations.length
  });
}