"use client";

import {
  useEffect,
  useState
} from "react";

import {
  useParams,
  useRouter
} from "next/navigation";

export default function ReservationPage() {

  const params = useParams();

  const router = useRouter();

  const [reservation, setReservation] =
    useState<any>(null);

  const [timeLeft, setTimeLeft] =
    useState(0);

  useEffect(() => {

    async function loadReservation() {

      const res =
        await fetch(
          `/api/reservation/${params.id}`
        );

      const data =
        await res.json();

      setReservation(data);
    }

    loadReservation();

  }, [params.id]);

  useEffect(() => {

    if (!reservation) return;

    const interval =
      setInterval(() => {

        const left =
          Math.floor(
            (
              new Date(
                reservation.expiresAt
              ).getTime()
              - Date.now()
            ) / 1000
          );

        setTimeLeft(left);

        if (left <= 0) {

          clearInterval(interval);

          alert(
            "Reservation expired"
          );

          router.push("/");
        }

      }, 1000);

    return () =>
      clearInterval(interval);

  }, [reservation]);

  async function confirm() {

    const res =
      await fetch(
        `/api/reservations/${params.id}/confirm`,
        {
          method: "POST"
        }
      );

    if (res.status === 410) {

      alert(
        "Reservation expired"
      );

      router.push("/");

      return;
    }

    alert(
      "Purchase confirmed"
    );

    router.push("/");
  }

  async function cancel() {

    await fetch(
      `/api/reservations/${params.id}/release`,
      {
        method: "POST"
      }
    );

    alert(
      "Reservation cancelled"
    );

    router.push("/");
  }

  if (!reservation) {

    return (
      <div className="p-10">
        Loading...
      </div>
    );
  }

  return (
    <main className="p-10">

      <h1 className="text-3xl font-bold mb-6">
        Reservation Details
      </h1>

      <p className="mb-2">
        Reservation ID:
        {reservation.id}
      </p>

      <p className="mb-4">
        Time Left:
        {timeLeft}s
      </p>

      <div className="space-x-4">

        <button
          onClick={confirm}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Confirm Purchase
        </button>

        <button
          onClick={cancel}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          Cancel
        </button>

      </div>

    </main>
  );
}