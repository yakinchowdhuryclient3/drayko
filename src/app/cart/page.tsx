"use client";

import Link from "next/link";
import Image from "next/image";
import TopBarClientOnly from "@/components/layout/TopBarClientOnly";
import NavbarClientOnly from "@/components/layout/NavbarClientOnly";
import FooterClientOnly from "@/components/layout/FooterClientOnly";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, totalPrice, clearCart } =
    useCart();

  const isRemote = (url: string) => url?.startsWith("http");

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      <TopBarClientOnly />
      <NavbarClientOnly />

      <div className="container-custom py-8 md:py-12">
        <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-wide mb-6 md:mb-8 text-[#f5f5f5]">
          Shopping Cart
        </h1>

        {items.length === 0 ? (
          <div className="text-center py-16 md:py-24">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#1a1a1a] mb-6">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[#666]"
              >
                <circle cx="8" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
              </svg>
            </div>
            <h2 className="text-xl font-bold mb-2 text-[#f5f5f5]">
              Your cart is empty
            </h2>
            <p className="text-sm text-[#a0a0a0] mb-6">
              Add some products to get started
            </p>
            <Link
              href="/"
              className="inline-block bg-[#d4af37] text-[#0a0a0a] px-8 py-3 text-xs md:text-sm font-bold uppercase tracking-wider hover:bg-[#f5d76e] transition"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10">
            <div className="lg:col-span-2">
              <div className="border border-[#2a2a2a] divide-y divide-[#2a2a2a]">
                {items.map((item, index) => (
                  <div
                    key={`${item.id}-${item.size}-${item.color}-${index}`}
                    className="flex gap-4 p-4"
                  >
                    <Link
                      href={`/product/${item.id}`}
                      className="relative w-20 h-24 md:w-24 md:h-32 bg-[#1a1a1a] flex-shrink-0 overflow-hidden border border-[#2a2a2a]"
                    >
                      {isRemote(item.image) ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-[#666] text-center p-1">
                          {item.name}
                        </div>
                      )}
                    </Link>

                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <Link
                          href={`/product/${item.id}`}
                          className="font-semibold text-sm md:text-base text-[#f5f5f5] hover:text-[#d4af37] line-clamp-2 block transition"
                        >
                          {item.name}
                        </Link>

                        <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-[#a0a0a0]">
                          {item.size && (
                            <span>
                              Size:{" "}
                              <span className="font-medium text-[#f5f5f5]">
                                {item.size}
                              </span>
                            </span>
                          )}
                          {item.color && (
                            <span>
                              Color:{" "}
                              <span className="font-medium text-[#f5f5f5]">
                                {item.color}
                              </span>
                            </span>
                          )}
                        </div>

                        <div className="mt-2 text-sm font-bold text-[#d4af37]">
                          ৳{item.price.toLocaleString()}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-3 gap-2">
                        <div className="inline-flex items-center border border-[#3a3a3a]">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity - 1,
                                item.size,
                                item.color
                              )
                            }
                            className="w-8 h-8 md:w-9 md:h-9 flex items-center justify-center hover:bg-[#222] transition text-[#f5f5f5]"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-10 text-center text-sm font-bold text-[#f5f5f5]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity + 1,
                                item.size,
                                item.color
                              )
                            }
                            disabled={
                              item.maxStock !== undefined &&
                              item.quantity >= item.maxStock
                            }
                            className="w-8 h-8 md:w-9 md:h-9 flex items-center justify-center hover:bg-[#222] transition text-[#f5f5f5] disabled:opacity-40 disabled:cursor-not-allowed"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() =>
                            removeFromCart(item.id, item.size, item.color)
                          }
                          className="text-xs text-[#a0a0a0] hover:text-red-400 transition uppercase tracking-wide"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between mt-4 text-xs md:text-sm">
                <Link
                  href="/"
                  className="font-semibold uppercase tracking-wide text-[#f5f5f5] hover:text-[#d4af37] transition"
                >
                  ← Continue Shopping
                </Link>
                <button
                  onClick={clearCart}
                  className="text-red-400 hover:text-red-300 font-semibold uppercase tracking-wide transition"
                >
                  Clear Cart
                </button>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-[#1a1a1a] border border-[#2a2a2a] p-5 md:p-6 sticky top-24">
                <h2 className="text-base md:text-lg font-bold uppercase tracking-wide mb-4 pb-3 border-b border-[#2a2a2a] text-[#f5f5f5]">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#a0a0a0]">Subtotal</span>
                    <span className="font-semibold text-[#f5f5f5]">
                      ৳{totalPrice.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex justify-between items-start gap-3">
                    <span className="text-[#a0a0a0] flex-shrink-0">
                      Delivery
                    </span>
                    <span className="text-xs text-[#666] text-right italic">
                      Calculated at checkout
                    </span>
                  </div>

                  <div className="border-t border-[#2a2a2a] pt-3 flex justify-between text-base font-bold text-[#d4af37]">
                    <span>Subtotal Total</span>
                    <span>৳{totalPrice.toLocaleString()}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="block w-full mt-5 bg-[#d4af37] text-[#0a0a0a] text-center py-3.5 text-xs md:text-sm font-bold uppercase tracking-wider hover:bg-[#f5d76e] transition"
                >
                  Proceed to Checkout
                </Link>

                <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#a0a0a0]">
                  🔒 Secure checkout
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <FooterClientOnly />
    </main>
  );
}