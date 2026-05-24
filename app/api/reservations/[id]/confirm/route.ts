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
          "Invalid reservation"
      },
      {
        status: 400
      }
    );
  }

  if (
    new Date() >
    reservation.expiresAt
  ) {

    return NextResponse.json(
      {
        message:
          "Reservation expired"
      },
      {
        status: 410
      }
    );
  }

  await prisma.reservation.update({
    where: {
      id: params.id
    },
    data: {
      status: "CONFIRMED"
    }
  });

  return NextResponse.json({
    success: true
  });
}