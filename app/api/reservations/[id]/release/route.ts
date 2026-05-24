import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  {
    params
  }: {
    params: {
      id: string
    }
  }
) {

  const reservation =
    await prisma.reservation.findUnique({
      where: {
        id: params.id
      }
    });

  if (!reservation) {

    return NextResponse.json(
      {
        message:
          "Reservation not found"
      },
      {
        status: 404
      }
    );
  }

  if (
    reservation.status !==
    "PENDING"
  ) {

    return NextResponse.json(
      {
        message:
          "Already processed"
      },
      {
        status: 400
      }
    );
  }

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

  return NextResponse.json({
    success: true
  });
}