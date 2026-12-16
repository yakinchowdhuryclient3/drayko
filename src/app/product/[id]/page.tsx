import Link from "next/link";
import { notFound } from "next/navigation";
import TopBar from "@/components/layout/TopBar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProductGallery from "@/components/product/ProductGallery";
import ProductInfo from "@/components/product/ProductInfo";
import {
  getProductById,
  getProductsStatic,
} from "@/lib/queries/products";

export const revalidate = 300;

export async function generateStaticParams() {
  const products = await getProductsStatic();
  return products.map((product) => ({
    id: product.id,
  }));
}

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const relatedProducts = product.category_slug
    ? await getProductsStatic(product.category_slug)
    : [];

  const related = relatedProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const images =
    product.images && product.images.length > 0
      ? product.images
      : [product.image || "/placeholder.jpg"];

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-[#f5f5f5]">
      <TopBar />
      <Navbar />

      {/* Breadcrumb */}
      <div className="container-custom pt-6 md:pt-8">
        <nav className="flex items-center gap-2 text-[11px] md:text-xs uppercase tracking-wide text-[#a0a0a0]">
          <Link
            href="/"
            prefetch={true}
            className="hover:text-[#d4af37] transition"
          >
            Home
          </Link>
          <span>/</span>
          {product.category_slug && (
            <>
              <Link
                href={`/category/${product.category_slug}`}
                prefetch={true}
                className="hover:text-[#d4af37] transition"
              >
                {product.category_name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-[#f5f5f5] font-semibold truncate">
            {product.name}
          </span>
        </nav>
      </div>

      {/* Main Content */}
      <div className="container-custom py-6 md:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12">
          <div>
            <ProductGallery images={images} name={product.name} />
          </div>
          <div>
            <ProductInfo
              product={{
                id: product.id,
                name: product.name,
                price: product.price,
                oldPrice: product.old_price ?? undefined,
                image: product.image || "/placeholder.jpg",
                images: product.images,
                categorySlug: product.category_slug || "",
                description: product.description ?? undefined,
                sizes: product.sizes,
                sizeStock: product.size_stock, // ← per-size stock
                colors: product.colors,
                stock: product.stock,
                isSale: product.is_sale,
                isNew: product.is_new,
                rating: product.rating,
                reviews: product.reviews_count,
                sizeGuideUrl: product.size_guide_url || null,
              }}
            />
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="py-10 md:py-14">
          <div className="container-custom">
            <div className="mb-6 md:mb-8">
              <h2 className="text-lg md:text-2xl font-bold uppercase tracking-wide text-[#f5f5f5]">
                You May Also Like
              </h2>
              <div className="w-12 h-1 bg-[#d4af37] mt-2" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
              {related.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.id}`}
                  prefetch={true}
                  className="group flex flex-col"
                >
                  <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#1a1a1a] border border-[#2a2a2a]">
                    <img
                      src={p.image || "/placeholder.jpg"}
                      alt={p.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {p.is_sale && (
                      <span className="absolute top-2 left-2 bg-[#d4af37] text-[#0a0a0a] text-[10px] font-bold px-2 py-1 uppercase">
                        Sale
                      </span>
                    )}
                    {p.is_new && !p.is_sale && (
                      <span className="absolute top-2 left-2 bg-[#0a0a0a] text-[#d4af37] border border-[#d4af37] text-[10px] font-bold px-2 py-1 uppercase">
                        New
                      </span>
                    )}
                  </div>
                  <div className="mt-3">
                    <h3 className="text-sm font-medium line-clamp-2 text-[#f5f5f5] group-hover:text-[#d4af37]">
                      {p.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm font-bold text-[#f5f5f5]">
                        ৳{p.price.toLocaleString()}
                      </span>
                      {p.old_price && (
                        <span className="text-xs text-[#888888] line-through">
                          ৳{p.old_price.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}