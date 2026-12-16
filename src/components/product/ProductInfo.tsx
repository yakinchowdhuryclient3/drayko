"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/context/CartContext";

type ColorItem = {
  name: string;
  hex: string;
};

type ProductProp = {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  image: string;
  images?: string[];
  categorySlug: string;
  description?: string;
  sizes?: string[];
  sizeStock?: Record<string, number> | null;
  colors?: ColorItem[];
  stock?: number;
  isSale?: boolean;
  isNew?: boolean;
  rating?: number;
  reviews?: number;
  sizeGuideUrl?: string | null;
};

type Props = {
  product: ProductProp;
};

export default function ProductInfo({ product }: Props) {
  const sizes = product.sizes || ["S", "M", "L", "XL", "XXL"];
  const colors =
    product.colors && product.colors.length > 0
      ? product.colors
      : [
          { name: "Black", hex: "#000000" },
          { name: "White", hex: "#ffffff" },
        ];

  const sizeStock = product.sizeStock || {};

  const firstAvailable =
    sizes.find((s) => (sizeStock[s] ?? 0) > 0) || sizes[0];

  const [selectedSize, setSelectedSize] = useState(firstAvailable);
  const [selectedColor, setSelectedColor] = useState(colors[0].name);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const { addToCart } = useCart();
  const router = useRouter();

  const hasSizeStock =
    product.sizeStock && Object.keys(product.sizeStock).length > 0;
  const selectedSizeStock = hasSizeStock
    ? sizeStock[selectedSize] ?? 0
    : product.stock ?? 0;

  const isOutOfStock = selectedSizeStock <= 0;

  useEffect(() => {
    if (selectedSizeStock > 0 && quantity > selectedSizeStock) {
      setQuantity(selectedSizeStock);
    }
    if (selectedSizeStock <= 0) {
      setQuantity(1);
    }
  }, [selectedSize, selectedSizeStock]);

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  const maxQty = Math.max(
    1,
    Math.min(selectedSizeStock > 0 ? selectedSizeStock : 1, 10)
  );
  const increaseQty = () => setQuantity((q) => Math.min(q + 1, maxQty));
  const decreaseQty = () => setQuantity((q) => Math.max(q - 1, 1));

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    addToCart(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size: selectedSize,
        color: selectedColor,
        maxStock: selectedSizeStock,
      },
      quantity
    );

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;

    try {
      const directBuyItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size: selectedSize,
        color: selectedColor,
        quantity,
      };

      if (typeof window !== "undefined") {
        localStorage.setItem(
          "drayko-direct-buy",
          JSON.stringify(directBuyItem)
        );
      }

      router.push("/checkout?direct=true");
    } catch (error) {
      console.error("Buy Now error:", error);
    }
  };

  const totalStock = hasSizeStock
    ? Object.values(sizeStock).reduce((a, b) => a + (b || 0), 0)
    : product.stock ?? 0;

  const isRemote = (url: string) => url?.startsWith("http");

  return (
    <>
      <div className="flex flex-col">
        {/* Product Name */}
        <h1 className="text-xl md:text-3xl font-bold uppercase tracking-wide mb-3 md:mb-4 text-[#f5f5f5]">
          {product.name}
        </h1>

        {/* Badges */}
        <div className="flex items-center gap-2 mb-3 md:mb-4 flex-wrap">
          {product.isSale && (
            <span className="bg-[#d4af37] text-[#0a0a0a] text-[10px] md:text-xs font-bold px-2 py-1 uppercase tracking-wider">
              Sale
            </span>
          )}
          {product.isNew && !product.isSale && (
            <span className="bg-[#0a0a0a] text-[#d4af37] border border-[#d4af37] text-[10px] md:text-xs font-bold px-2 py-1 uppercase tracking-wider">
              New
            </span>
          )}
          {totalStock > 0 && (
            <span className="bg-green-500/20 text-green-400 text-[10px] md:text-xs font-bold px-2 py-1 uppercase tracking-wider">
              In Stock
            </span>
          )}
          {totalStock === 0 && (
            <span className="bg-red-500/20 text-red-400 text-[10px] md:text-xs font-bold px-2 py-1 uppercase tracking-wider">
              Out of Stock
            </span>
          )}
        </div>

        {/* Price */}
        <div className="flex items-end gap-3 mb-4 md:mb-5 pb-4 border-b border-[#2a2a2a]">
          <span className="text-2xl md:text-3xl font-bold text-[#d4af37]">
            ৳{product.price.toLocaleString()}
          </span>
          {product.oldPrice && (
            <>
              <span className="text-base md:text-lg text-[#888] line-through">
                ৳{product.oldPrice.toLocaleString()}
              </span>
              <span className="text-xs md:text-sm font-bold bg-[#d4af37] text-[#0a0a0a] px-2 py-1">
                -{discount}%
              </span>
            </>
          )}
        </div>

        {/* Description */}
        <p className="text-sm md:text-base text-[#a0a0a0] leading-relaxed mb-5">
          {product.description ||
            `Premium quality ${product.name.toLowerCase()}, crafted with attention to detail.`}
        </p>

        {/* Size Selector */}
        <div className="mb-4 md:mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#f5f5f5]">
              Size
            </span>
            {product.sizeGuideUrl && (
              <button
                type="button"
                onClick={() => setShowSizeGuide(true)}
                className="text-xs text-[#a0a0a0] hover:text-[#d4af37] underline flex items-center gap-1"
              >
                Size Guide
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const stockForSize = hasSizeStock
                ? sizeStock[size] ?? 0
                : product.stock ?? 0;
              const isSizeOut = stockForSize <= 0;

              return (
                <button
                  key={size}
                  onClick={() => {
                    if (isSizeOut) return;
                    setSelectedSize(size);
                  }}
                  disabled={isSizeOut}
                  className={`min-w-[44px] h-10 px-3 text-sm font-semibold border transition relative ${
                    selectedSize === size
                      ? "bg-[#d4af37] text-[#0a0a0a] border-[#d4af37]"
                      : isSizeOut
                      ? "bg-[#111] text-[#555] border-[#2a2a2a] cursor-not-allowed line-through"
                      : "bg-[#1a1a1a] text-[#f5f5f5] border-[#3a3a3a] hover:border-[#d4af37]"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
          {hasSizeStock && selectedSizeStock > 0 && (
            <p className="text-xs text-[#a0a0a0] mt-2">
              Only <b className="text-[#d4af37]">{selectedSizeStock}</b> pcs
              left in size <b className="text-[#f5f5f5]">{selectedSize}</b>
            </p>
          )}
        </div>

        {/* Color Selector */}
        <div className="mb-4 md:mb-5">
          <div className="mb-2">
            <span className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#f5f5f5]">
              Color:{" "}
              <span className="text-[#a0a0a0] font-normal normal-case">
                {selectedColor}
              </span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => (
              <button
                key={color.name}
                onClick={() => setSelectedColor(color.name)}
                aria-label={color.name}
                title={color.name}
                className={`w-9 h-9 md:w-10 md:h-10 rounded-full border-2 transition ${
                  selectedColor === color.name
                    ? "border-[#d4af37] scale-110"
                    : "border-[#3a3a3a] hover:border-[#d4af37]"
                }`}
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        </div>

        {/* Quantity */}
        <div className="mb-5 md:mb-6">
          <span className="text-xs md:text-sm font-bold uppercase tracking-wider block mb-2 text-[#f5f5f5]">
            Quantity
          </span>
          <div className="inline-flex items-center border border-[#3a3a3a]">
            <button
              onClick={decreaseQty}
              disabled={isOutOfStock || quantity <= 1}
              className="w-10 h-10 flex items-center justify-center hover:bg-[#222] transition disabled:opacity-40 text-[#f5f5f5]"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="w-12 text-center text-sm font-bold text-[#f5f5f5]">
              {quantity}
            </span>
            <button
              onClick={increaseQty}
              disabled={isOutOfStock || quantity >= maxQty}
              className="w-10 h-10 flex items-center justify-center hover:bg-[#222] transition disabled:opacity-40 text-[#f5f5f5]"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`flex-1 h-12 border-2 text-sm font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 ${
              isOutOfStock
                ? "bg-[#222] text-[#666] border-[#222] cursor-not-allowed"
                : added
                ? "bg-green-600 text-white border-green-600"
                : "bg-[#1a1a1a] text-[#f5f5f5] border-[#f5f5f5] hover:bg-[#222]"
            }`}
          >
            {isOutOfStock
              ? "Out of Stock"
              : added
              ? "✓ Added!"
              : "Add to Cart"}
          </button>

          <button
            onClick={handleBuyNow}
            disabled={isOutOfStock}
            className="flex-1 h-12 bg-[#d4af37] text-[#0a0a0a] text-sm font-bold uppercase tracking-wider hover:bg-[#f5d76e] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            Buy Now
          </button>
        </div>

        {/* Trust Badges */}
        <div className="space-y-2 pt-4 border-t border-[#2a2a2a]">
          <div className="flex items-center gap-2 text-xs md:text-sm text-[#a0a0a0]">
            <span>✓ Ready to Ship</span>
          </div>
          <div className="flex items-center gap-2 text-xs md:text-sm text-[#a0a0a0]">
            <span>✓ 7 days easy return policy</span>
          </div>
        </div>
      </div>

      {/* SIZE GUIDE MODAL */}
      {showSizeGuide && product.sizeGuideUrl && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setShowSizeGuide(false)}
        >
          <div
            className="relative max-w-3xl max-h-[90vh] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowSizeGuide(false)}
              className="absolute top-3 right-3 z-10 w-10 h-10 bg-[#d4af37] text-[#0a0a0a] flex items-center justify-center hover:bg-[#f5d76e] transition shadow-lg"
            >
              ✕
            </button>
            {isRemote(product.sizeGuideUrl) ? (
              <Image
                src={product.sizeGuideUrl}
                alt="Size Guide"
                width={1200}
                height={1600}
                sizes="(max-width: 768px) 100vw, 768px"
                className="w-full h-full max-h-[90vh] object-contain bg-[#1a1a1a]"
              />
            ) : (
              <img
                src={product.sizeGuideUrl}
                alt="Size Guide"
                className="w-full h-full max-h-[90vh] object-contain bg-[#1a1a1a]"
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}