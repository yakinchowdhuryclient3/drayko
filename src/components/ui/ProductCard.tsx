"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

type ColorItem = {
  name: string;
  hex: string;
};

type ProductInput = {
  id: string;
  name: string;
  price: number;
  old_price?: number | null;
  oldPrice?: number | null;
  image?: string;
  images?: string[];
  colors?: ColorItem[] | string[];
  is_sale?: boolean;
  isSale?: boolean;
  is_new?: boolean;
  isNew?: boolean;
};

type Props = {
  product: ProductInput;
};

export default function ProductCard({ product }: Props) {
  const [imgError, setImgError] = useState(false);

  const oldPrice = product.old_price ?? product.oldPrice;
  const isSale = product.is_sale ?? product.isSale;
  const isNew = product.is_new ?? product.isNew;

  const image =
    product.image ||
    (Array.isArray(product.images) ? product.images[0] : null) ||
    "";

  const isRemote = image.startsWith("http");

  return (
    <Link
      href={`/product/${product.id}`}
      prefetch={true}
      className="group flex flex-col"
    >
      <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#1a1a1a] border border-[#2a2a2a]">
        {imgError || !image ? (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1a1a1a] to-[#2a2a2a] text-[#666] text-xs font-semibold uppercase text-center p-2">
            {product.name}
          </div>
        ) : isRemote ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : (
          // Local image (e.g. /placeholder.jpg) — direct img
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        )}

        {isSale && (
          <span className="absolute top-2 left-2 bg-[#d4af37] text-[#0a0a0a] text-[10px] font-bold px-2 py-1 uppercase tracking-wider">
            Sale
          </span>
        )}

        {isNew && !isSale && (
          <span className="absolute top-2 left-2 bg-[#0a0a0a] text-[#d4af37] border border-[#d4af37] text-[10px] font-bold px-2 py-1 uppercase tracking-wider">
            New
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-1">
        <h3 className="text-sm font-medium text-[#f5f5f5] line-clamp-2 leading-snug group-hover:text-[#d4af37] transition">
          {product.name}
        </h3>

        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-[#f5f5f5]">
            ৳{product.price.toLocaleString()}
          </span>
          {oldPrice && (
            <span className="text-xs text-[#888] line-through">
              ৳{oldPrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}