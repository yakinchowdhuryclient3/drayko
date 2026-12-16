"use client";

import { useState, useMemo } from "react";
import ProductCard from "@/components/ui/ProductCard";
import type { Product } from "@/lib/queries/products";

type SortOption = "relevance" | "price-low" | "price-high" | "newest";

type Props = {
  products: Product[];
};

export default function WinterCollectionClient({ products }: Props) {
  const [sortBy, setSortBy] = useState<SortOption>("relevance");

  const sortedProducts = useMemo(() => {
    const sorted = [...products];

    switch (sortBy) {
      case "price-low":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        sorted.sort((a, b) => {
          if (a.is_new && !b.is_new) return -1;
          if (!a.is_new && b.is_new) return 1;
          return 0;
        });
        break;
      default:
        break;
    }

    return sorted;
  }, [products, sortBy]);

  return (
    <div className="container-custom py-6 md:py-10">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#2a2a2a]">
        <p className="text-xs md:text-sm text-[#a0a0a0]">
          Showing{" "}
          <span className="font-bold text-[#d4af37]">
            {sortedProducts.length}
          </span>{" "}
          products
        </p>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="h-9 px-3 border border-[#3a3a3a] bg-[#1a1a1a] text-[#f5f5f5] text-xs md:text-sm focus:outline-none focus:border-[#d4af37] transition"
        >
          <option value="relevance">Sort: Featured</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="newest">Newest First</option>
        </select>
      </div>

      {sortedProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
          {sortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-[#a0a0a0]">Winter collection coming soon</p>
        </div>
      )}
    </div>
  );
}