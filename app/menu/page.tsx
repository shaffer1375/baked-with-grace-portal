// app/menu/page.tsx
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  base_price: number;
  category: string;
};

export const revalidate = 60;

async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('id, name, slug, description, base_price, category')
    .eq('is_active', true)
    .order('category', { ascending: true });

  if (error) {
    console.error('Error loading products:', error);
    return [];
  }

  return (data || []) as Product[];
}

export default async function MenuPage() {
  const products = await getProducts();
  const categories = Array.from(new Set(products.map((p) => p.category)));

  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-[#1a0f12] to-black text-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Header */}
        <header className="mb-10 text-center">
          <p className="text-xs tracking-[0.3em] uppercase text-pink-200/80 mb-3">
            Baked with Grace
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold mb-3">
            Signature Cakes & Bouqcakes Menu
          </h1>
          <p className="text-sm md:text-base text-gray-300 max-w-2xl mx-auto">
            Handcrafted buttercream florals, luxe cakes, cupcakes, cookies & bouqcakes.
            Browse the menu below and tap a product to start your custom order.
          </p>
        </header>

        {/* No products */}
        {products.length === 0 && (
          <p className="text-sm text-gray-400">
            No products are available yet. Add items in Supabase to see them here.
          </p>
        )}

        {/* Categories */}
        {categories.map((category) => {
          const items = products.filter((p) => p.category === category);
          return (
            <section key={category} className="mb-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">
                  {category}
                </h2>
                <div className="h-px flex-1 ml-4 bg-gradient-to-r from-pink-300/60 via-rose-500/40 to-transparent" />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {items.map((product) => (
                  <Link
                    key={product.id}
                    href={`/product?slug=${product.slug}`}
                    className="group border border-pink-200/20 rounded-xl bg-black/30 backdrop-blur-sm p-4 hover:border-pink-300/60 hover:bg-black/50 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-3 mb-2">
                        <h3 className="text-base font-semibold group-hover:text-pink-200 transition-colors">
                          {product.name}
                        </h3>
                        <span className="text-sm text-pink-200 font-medium whitespace-nowrap">
                          from ${product.base_price.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        {product.description || 'Custom-designed just for your event.'}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-pink-200/80">
                        Tap to customize & inquire
                      </span>
                      <span className="inline-flex items-center gap-1 text-pink-100/80">
                        <span className="h-1 w-1 rounded-full bg-pink-200" />
                        Details
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}

