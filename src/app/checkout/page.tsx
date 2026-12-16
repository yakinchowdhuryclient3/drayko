"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import TopBarClientOnly from "@/components/layout/TopBarClientOnly";
import NavbarClientOnly from "@/components/layout/NavbarClientOnly";
import FooterClientOnly from "@/components/layout/FooterClientOnly";
import { useCart } from "@/context/CartContext";
import { createOrder } from "@/lib/queries/orders";

const divisions = [
  "Chittagong",
  "Dhaka",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
];

const deliveryCharges: Record<string, number> = {
  Chittagong: 70,
  Dhaka: 130,
  Rajshahi: 130,
  Khulna: 130,
  Barishal: 130,
  Sylhet: 130,
  Rangpur: 130,
  Mymensingh: 130,
};

type DirectBuyItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  size?: string;
  color?: string;
  quantity: number;
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items: cartItems, totalPrice: cartTotalPrice, clearCart } = useCart();

  const [directItem, setDirectItem] = useState<DirectBuyItem | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("drayko-direct-buy");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.id) {
          setDirectItem(parsed);
        }
      }
    } catch (e) {
      console.error("Direct buy parse error:", e);
    }
  }, []);

  const items = directItem
    ? [
        {
          id: directItem.id,
          name: directItem.name,
          price: directItem.price,
          image: directItem.image,
          size: directItem.size,
          color: directItem.color,
          quantity: directItem.quantity,
        },
      ]
    : cartItems;

  const totalPrice = directItem
    ? directItem.price * directItem.quantity
    : cartTotalPrice;

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    altPhone: "",
    division: "",
    district: "",
    area: "",
    address: "",
    note: "",
    paymentMethod: "cod",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const deliveryCharge = form.division
    ? deliveryCharges[form.division] || 130
    : 0;

  const grandTotal = totalPrice + deliveryCharge;

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.name.trim()) newErrors.name = "Full name is required";
    if (!form.phone.trim()) newErrors.phone = "Phone number is required";
    else if (!/^01[3-9]\d{8}$/.test(form.phone.trim()))
      newErrors.phone = "Enter a valid 11-digit phone number";

    if (!form.division) newErrors.division = "Select a division";
    if (!form.district.trim()) newErrors.district = "District is required";
    if (!form.area.trim()) newErrors.area = "Area is required";
    if (!form.address.trim()) newErrors.address = "Full address is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (items.length === 0) {
      alert("Your cart is empty");
      return;
    }

    setSubmitting(true);

    try {
      const orderInput = {
        customer_name: form.name.trim(),
        customer_phone: form.phone.trim(),
        customer_email: form.email.trim() || undefined,
        alt_phone: form.altPhone.trim() || undefined,
        division: form.division,
        district: form.district.trim(),
        area: form.area.trim(),
        address: form.address.trim(),
        delivery_note: form.note.trim() || undefined,
        subtotal: totalPrice,
        delivery_charge: deliveryCharge,
        total: grandTotal,
        payment_method: form.paymentMethod,
        items: items.map((item) => ({
          product_id: item.id,
          product_name: item.name,
          product_image: item.image || null,
          size: item.size || "",
          color: item.color || "",
          price: item.price,
          quantity: item.quantity,
        })),
      };

      const { order, error } = await createOrder(orderInput);

      if (error || !order) {
        alert("Failed to place order: " + (error || "Unknown error"));
        setSubmitting(false);
        return;
      }

      if (directItem) {
        localStorage.removeItem("drayko-direct-buy");
      } else {
        clearCart();
      }

      router.push(
        `/order-success?orderId=${order.order_number}&phone=${order.customer_phone}`
      );
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  const isRemote = (url: string) => url?.startsWith("http");

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-[#0a0a0a]">
        <TopBarClientOnly />
        <NavbarClientOnly />
        <div className="container-custom py-16 md:py-24 text-center">
          <h1 className="text-2xl md:text-3xl font-bold mb-4 text-[#f5f5f5]">
            Your Cart is Empty
          </h1>
          <p className="text-[#a0a0a0] mb-8">
            Add products before proceeding to checkout
          </p>
          <Link
            href="/"
            className="inline-block bg-[#d4af37] text-[#0a0a0a] px-8 py-3 text-xs md:text-sm font-bold uppercase tracking-wider hover:bg-[#f5d76e] transition"
          >
            Continue Shopping
          </Link>
        </div>
        <FooterClientOnly />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      <TopBarClientOnly />
      <NavbarClientOnly />

      <div className="container-custom py-6 md:py-10">
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-wide text-[#f5f5f5]">
            Checkout
          </h1>
          <div className="flex items-center gap-2 mt-2 text-xs md:text-sm text-[#a0a0a0]">
            <Link href="/cart" className="hover:text-[#d4af37] transition">
              Cart
            </Link>
            <span>→</span>
            <span className="text-[#d4af37] font-semibold">Checkout</span>
            <span>→</span>
            <span>Confirmation</span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10">
            <div className="lg:col-span-2 space-y-6">
              {/* Contact Info */}
              <div className="border border-[#2a2a2a] p-5 md:p-6">
                <h2 className="text-base md:text-lg font-bold uppercase tracking-wide mb-4 pb-3 border-b border-[#2a2a2a] text-[#f5f5f5]">
                  Contact Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-[#a0a0a0]">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className={`w-full h-11 px-3 border bg-[#1a1a1a] text-[#f5f5f5] text-sm focus:outline-none transition ${
                        errors.name
                          ? "border-red-500 focus:border-red-500"
                          : "border-[#3a3a3a] focus:border-[#d4af37]"
                      }`}
                    />
                    {errors.name && (
                      <p className="text-xs text-red-500 mt-1">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-[#a0a0a0]">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="01XXXXXXXXX"
                      maxLength={11}
                      className={`w-full h-11 px-3 border bg-[#1a1a1a] text-[#f5f5f5] text-sm focus:outline-none transition ${
                        errors.phone
                          ? "border-red-500 focus:border-red-500"
                          : "border-[#3a3a3a] focus:border-[#d4af37]"
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-[#a0a0a0]">
                      Alternative Phone
                    </label>
                    <input
                      type="tel"
                      name="altPhone"
                      value={form.altPhone}
                      onChange={handleChange}
                      placeholder="01XXXXXXXXX (optional)"
                      maxLength={11}
                      className="w-full h-11 px-3 border border-[#3a3a3a] bg-[#1a1a1a] text-[#f5f5f5] text-sm focus:outline-none focus:border-[#d4af37] transition"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-[#a0a0a0]">
                      Email (optional)
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full h-11 px-3 border border-[#3a3a3a] bg-[#1a1a1a] text-[#f5f5f5] text-sm focus:outline-none focus:border-[#d4af37] transition"
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="border border-[#2a2a2a] p-5 md:p-6">
                <h2 className="text-base md:text-lg font-bold uppercase tracking-wide mb-4 pb-3 border-b border-[#2a2a2a] text-[#f5f5f5]">
                  Shipping Address
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-[#a0a0a0]">
                      Division <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="division"
                      value={form.division}
                      onChange={handleChange}
                      className={`w-full h-11 px-3 border bg-[#1a1a1a] text-[#f5f5f5] text-sm focus:outline-none transition ${
                        errors.division
                          ? "border-red-500 focus:border-red-500"
                          : "border-[#3a3a3a] focus:border-[#d4af37]"
                      }`}
                    >
                      <option value="">Select Division</option>
                      {divisions.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    {errors.division && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.division}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-[#a0a0a0]">
                      District <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="district"
                      value={form.district}
                      onChange={handleChange}
                      placeholder="Enter district"
                      className={`w-full h-11 px-3 border bg-[#1a1a1a] text-[#f5f5f5] text-sm focus:outline-none transition ${
                        errors.district
                          ? "border-red-500 focus:border-red-500"
                          : "border-[#3a3a3a] focus:border-[#d4af37]"
                      }`}
                    />
                    {errors.district && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.district}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-[#a0a0a0]">
                      Area / Thana <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="area"
                      value={form.area}
                      onChange={handleChange}
                      placeholder="e.g. Agrabad, Halishahar"
                      className={`w-full h-11 px-3 border bg-[#1a1a1a] text-[#f5f5f5] text-sm focus:outline-none transition ${
                        errors.area
                          ? "border-red-500 focus:border-red-500"
                          : "border-[#3a3a3a] focus:border-[#d4af37]"
                      }`}
                    />
                    {errors.area && (
                      <p className="text-xs text-red-500 mt-1">{errors.area}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-[#a0a0a0]">
                      Full Address <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="House/Building, Road, Landmark..."
                      rows={3}
                      className={`w-full px-3 py-2.5 border bg-[#1a1a1a] text-[#f5f5f5] text-sm focus:outline-none transition resize-none ${
                        errors.address
                          ? "border-red-500 focus:border-red-500"
                          : "border-[#3a3a3a] focus:border-[#d4af37]"
                      }`}
                    />
                    {errors.address && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.address}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-[#a0a0a0]">
                      Delivery Note (optional)
                    </label>
                    <textarea
                      name="note"
                      value={form.note}
                      onChange={handleChange}
                      placeholder="Any special instruction for delivery..."
                      rows={2}
                      className="w-full px-3 py-2.5 border border-[#3a3a3a] bg-[#1a1a1a] text-[#f5f5f5] text-sm focus:outline-none focus:border-[#d4af37] transition resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="border border-[#2a2a2a] p-5 md:p-6">
                <h2 className="text-base md:text-lg font-bold uppercase tracking-wide mb-4 pb-3 border-b border-[#2a2a2a] text-[#f5f5f5]">
                  Payment Method
                </h2>

                <div className="space-y-3">
                  <label
                    className={`flex items-center gap-3 p-4 border cursor-pointer transition ${
                      form.paymentMethod === "cod"
                        ? "border-[#d4af37] bg-[#1a1a1a]"
                        : "border-[#3a3a3a] hover:border-[#d4af37]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={form.paymentMethod === "cod"}
                      onChange={handleChange}
                      className="w-4 h-4 accent-[#d4af37]"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-sm text-[#f5f5f5]">
                        Cash on Delivery
                      </div>
                      <div className="text-xs text-[#a0a0a0]">
                        Pay when you receive the product
                      </div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-4 border border-[#2a2a2a] cursor-not-allowed opacity-60">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="online"
                      disabled
                      className="w-4 h-4"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-sm text-[#f5f5f5]">
                        bKash / Nagad{" "}
                        <span className="text-[10px] bg-[#2a2a2a] text-[#a0a0a0] px-2 py-0.5 ml-1 uppercase">
                          Coming Soon
                        </span>
                      </div>
                      <div className="text-xs text-[#a0a0a0]">
                        Online payment will be available soon
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-[#1a1a1a] border border-[#2a2a2a] p-5 md:p-6 sticky top-24">
                <h2 className="text-base md:text-lg font-bold uppercase tracking-wide mb-4 pb-3 border-b border-[#2a2a2a] text-[#f5f5f5]">
                  Order Summary
                </h2>

                <div className="max-h-64 overflow-y-auto space-y-3 mb-4 pb-4 border-b border-[#2a2a2a]">
                  {items.map((item, index) => (
                    <div
                      key={`${item.id}-${item.size}-${item.color}-${index}`}
                      className="flex gap-3"
                    >
                      <div className="relative w-14 h-16 bg-[#0a0a0a] flex-shrink-0 border border-[#2a2a2a] overflow-hidden">
                        {isRemote(item.image) ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="56px"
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
                      </div>
                      <div className="flex-1 min-w-0 text-xs">
                        <div className="font-semibold line-clamp-2 leading-snug text-[#f5f5f5]">
                          {item.name}
                        </div>
                        <div className="text-[#a0a0a0] mt-1">
                          {item.size && `Size: ${item.size}`}
                          {item.size && item.color && " • "}
                          {item.color && item.color}
                        </div>
                        <div className="font-bold mt-1 text-[#d4af37]">
                          ৳{item.price.toLocaleString()} × {item.quantity}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#a0a0a0]">Subtotal</span>
                    <span className="font-semibold text-[#f5f5f5]">
                      ৳{totalPrice.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-[#a0a0a0]">Delivery</span>
                    <span className="font-semibold text-[#f5f5f5]">
                      {form.division ? (
                        `৳${deliveryCharge}`
                      ) : (
                        <span className="text-[#666666] text-xs italic">
                          Select division
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="border-t border-[#2a2a2a] pt-3 flex justify-between text-base font-bold text-[#d4af37]">
                    <span>Total</span>
                    <span>৳{grandTotal.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-5 bg-[#d4af37] text-[#0a0a0a] py-3.5 text-xs md:text-sm font-bold uppercase tracking-wider hover:bg-[#f5d76e] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? "Placing Order..." : "Place Order"}
                </button>

                <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#a0a0a0]">
                  🔒 Secure checkout
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>

      <FooterClientOnly />
    </main>
  );
}