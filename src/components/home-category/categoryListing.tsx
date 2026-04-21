"use client";

import React, { useEffect, useState } from "react";
import CategoryCard from "./CategoryCard";

type Category = {
  id: string;
  name: string;
  image?: string;
};

type CategorySectionProps = {
  onCategorySelect?: (category: Category) => void;
};

export default function CategorySection({ onCategorySelect }: CategorySectionProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch("/api/category", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to fetch categories");
        const data = await res.json();
        setCategories(data);
      } catch (error) {
        console.error("Failed to load categories", error);
      } finally {
        setLoading(false);
      }
    }
    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="page-wrap py-10">
        <h2 className="page-title">SHOP BY CATEGORY</h2>
        <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-5 lg:gap-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-square bg-gray-100 animate-pulse rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <h2 className="page-title">SHOP BY CATEGORY</h2>

      <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-5 lg:gap-8">
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            onSelect={onCategorySelect}
          />
        ))}
      </div>
    </div>
  );
}
