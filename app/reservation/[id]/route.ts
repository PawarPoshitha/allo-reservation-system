import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  context: any
) {

  try {

    const id =
      context.params.id;

    const reservation =
      await prisma.reservation.findUnique({
        where: {
          id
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

    return NextResponse.json(
      reservation
    );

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