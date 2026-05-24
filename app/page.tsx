"use client";

import {
  useEffect,
  useState
} from "react";

import {
  useRouter
} from "next/navigation";

export default function HomePage() {

  const router = useRouter();

  const [products, setProducts] =
    useState<any[]>([]);

  async function loadProducts() {

    const res =
      await fetch("/api/products");

    const data =
      await res.json();

    setProducts(data);
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function reserve(
    inventoryId: string
  ) {

    const res =
      await fetch(
        "/api/reservations",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify({
            inventoryId,
            quantity: 1
          })
        }
      );

    if (res.status === 409) {

      alert(
        "Not enough stock"
      );

      return;
    }

    const data =
      await res.json();

    router.push(
      `/reservation/${data.id}`
    );

    loadProducts();
  }

  return (
    <main className="p-10">

      <h1 className="text-3xl font-bold mb-6">
        Inventory System
      </h1>

      <div className="space-y-4">

        {products.map((item) => (

          <div
            key={item.inventoryId}
            className="border rounded p-4"
          >

            <h2 className="text-xl font-bold">
              {item.productName}
            </h2>

            <p>
              Warehouse:
              {item.warehouseName}
            </p>

            <p>
              Available Stock:
              {item.available}
            </p>

            <button
              onClick={() =>
                reserve(
                  item.inventoryId
                )
              }
              className="bg-black text-white px-4 py-2 mt-3 rounded"
            >
              Reserve
            </button>

          </div>
        ))}

      </div>

    </main>
  );
}