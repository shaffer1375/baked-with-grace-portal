// app/product/page.tsx
"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  base_price: number;
  category: string;
  image_url: string | null;
  min_servings: number | null;
  max_servings: number | null;
  flavor_options: string[] | null;
};

export default function ProductPage() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug");

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      setLoading(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from("products")
        .select(
          "id, name, slug, description, base_price, category, image_url, min_servings, max_servings, flavor_options"
        )
        .eq("slug", slug)
        .single();

      if (error || !data) {
        console.error("Error loading product:", error);
        setErrorMsg("Product not found.");
        setProduct(null);
      } else {
        setProduct(data as Product);
      }

      setLoading(false);
    };

    fetchProduct();
  }, [slug]);

  if (!slug) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-semibold mb-3">Product not specified</h1>
        <p className="text-sm text-gray-600">
          This page expects a product slug, for example:
          <br />
          <code>/product?slug=signature-floral-bouqcake</code>
        </p>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <p className="text-sm text-gray-600">Loading product…</p>
      </main>
    );
  }

  if (errorMsg || !product) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-semibold mb-3">Product not found</h1>
        <p className="text-sm text-gray-600 mb-2">
          Slug: <code>{slug}</code>
        </p>
        {errorMsg && <p className="text-sm text-red-500">{errorMsg}</p>}
      </main>
    );
  }

  const minServings = product.min_servings ?? 12;
  const maxServings = product.max_servings ?? minServings;

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <div className="grid gap-6 md:grid-cols-2">
        {product.image_url && (
          <div className="w-full overflow-hidden rounded-lg border border-gray-700">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div>
          <h1 className="text-3xl font-semibold mb-2">{product.name}</h1>

          <p className="text-sm text-gray-500 capitalize mb-2">
            {product.category}
          </p>

          {product.description && (
            <p className="text-gray-300 mb-4">{product.description}</p>
          )}

          <p className="font-semibold mb-2">
            Starting at ${product.base_price.toFixed(2)}
          </p>

          <p className="text-sm text-gray-400 mb-4">
            Approx. servings: {minServings}
            {maxServings !== minServings && `–${maxServings}`}+
          </p>

          {product.flavor_options && product.flavor_options.length > 0 && (
            <p className="text-sm text-gray-300 mb-4">
              Popular flavors: {product.flavor_options.join(", ")}
            </p>
          )}

          <a
            href={`/order?productId=${product.id}`}
            className="inline-block rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Request this item
          </a>
        </div>
      </div>
    </main>
  );
}
