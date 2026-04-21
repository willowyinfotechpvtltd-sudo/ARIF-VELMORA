import { inventoryColumns } from "@/components/inventory/inventory-column";
import InvenotryTable from "@/components/inventory/inventory-table";
import React from "react";
import { Brand , Category } from "@prisma/client";
import { getApiBaseUrl } from "@/lib/get-api-base-url";

export default async function InvenotryPage() {
  const apiBaseUrl = await getApiBaseUrl();
  const [brandsRes, categoriesRes] = await Promise.all([
    fetch(`${apiBaseUrl}/brand`, { cache: "no-store" }),
    fetch(`${apiBaseUrl}/category`, { cache: "no-store" }),
  ]);

  if (!brandsRes.ok || !categoriesRes.ok) {
    throw new Error("Failed to fetch inventory page data");
  }

  const brands: Brand[] = await brandsRes.json();
  const categories: Category[] = await categoriesRes.json();

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Invenotry</h1>
              <p className="text-muted-foreground">Manage Invenotry</p>
            </div>
          </div>

          <InvenotryTable brands={brands} categories={categories} columns={inventoryColumns} />
        </div>
      </div>
    </div>
  );
}
