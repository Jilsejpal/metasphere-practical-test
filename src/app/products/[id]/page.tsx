
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import Navbar from "@/components/Navbar";
import { ArrowLeft, Star, Landmark, DollarSign } from "lucide-react";
import { getProduct } from "@/api/products";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    const resolvedParams = await params;
    redirect(`/login?callbackUrl=/products/${resolvedParams.id}`);
  }

  const resolvedParams = await params;
  const product = await getProduct(resolvedParams.id);

  if (!product) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        <div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Products</span>
          </Link>
        </div>

        <div className="bg-white border border-stone-200 rounded-3xl overflow-hidden shadow-sm p-6 sm:p-8 flex flex-col md:flex-row gap-8">


          <div className="w-full md:w-1/2 flex flex-col gap-4">
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-stone-50 border border-stone-150 flex items-center justify-center p-4">
              <img
                src={product.thumbnail || product.images[0]}
                alt={product.title}
                className="object-contain max-h-full max-w-full"
              />
            </div>
          </div>

          <div className="w-full md:w-1/2 flex flex-col justify-between gap-6">
            <div className="space-y-4">

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 border border-stone-200 text-stone-600 capitalize">
                {product.category.replace("-", " ")}
              </span>

              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
                  {product.title}
                </h1>
                <span className="text-2xl font-black text-stone-900 flex items-center">
                  <DollarSign className="w-5 h-5 text-stone-700" />
                  {product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
                {product.brand && (
                  <p className="text-stone-500 text-sm font-medium mt-1 flex items-center gap-1.5">
                    <Landmark className="w-4 h-4 text-stone-400" />
                    <span>Brand: {product.brand}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-1 rounded-lg text-sm font-bold">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                  <span>{product.rating.toFixed(2)}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                  Description
                </h3>
                <p className="text-stone-650 text-sm leading-relaxed">
                  {product.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
