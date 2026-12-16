import TopBar from "@/components/layout/TopBar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WinterCollectionClient from "./WinterCollectionClient";
import { getProductsStatic } from "@/lib/queries/products";

export const revalidate = 300;

export const metadata = {
  title: "Winter Collection - Drayko",
  description: "Premium winter collection for men",
};

export default async function WinterCollectionPage() {
  const products = await getProductsStatic("winter-collection");

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-[#f5f5f5]">
      <TopBar />
      <Navbar />

      <div className="border-b border-[#2a2a2a] bg-gradient-to-r from-[#1a1a1a] to-[#0a0a0a]">
        <div className="container-custom py-8 md:py-12">
          <p className="text-[10px] md:text-xs font-semibold uppercase tracking-widest text-[#d4af37] mb-2">
            Season 2026
          </p>
          <h1 className="text-2xl md:text-4xl font-bold uppercase tracking-wide text-[#f5f5f5]">
            Winter Collection
          </h1>
          <p className="text-xs md:text-sm text-[#a0a0a0] mt-2">
            {products.length} products — Premium warmth, timeless style
          </p>
        </div>
      </div>

      <WinterCollectionClient products={products} />

      <Footer />
    </main>
  );
}