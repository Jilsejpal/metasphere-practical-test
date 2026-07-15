import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import SearchInput from "@/components/SearchInput";
import CategoryFilter from "@/components/CategoryFilter";
import DeleteButton from "@/components/DeleteButton";
import ProductModalController from "@/components/ProductModalController";
import { Eye, Box, Pencil } from "lucide-react";
import { getProductsData, getCategories, getProduct } from "@/api/products";
import Pagination from "@/components/Pagination";

export const dynamic = "force-dynamic";

const ITEMS_PER_PAGE = 10;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; category?: string | string[]; page?: string | string[]; create?: string; edit?: string }>;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  if (!token) {
    redirect("/login?callbackUrl=/products");
  }

  const resolvedParams = await searchParams;
  const categories = await getCategories();
  const { products, total } = await getProductsData(resolvedParams);


  const create = resolvedParams.create === "true";
  const editId = resolvedParams.edit;
  let productToEdit = null;

  if (editId) {
    productToEdit = await getProduct(editId);
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              Products Catalog
            </h1>
          </div>
          <div>
            <Link
              href={`/products?${(() => {
                const params = new URLSearchParams(resolvedParams as any);
                params.set("create", "true");
                params.delete("edit");
                return params.toString();
              })()}`}
              className="inline-flex items-center gap-1.5 bg-stone-900 hover:bg-stone-850 text-white text-sm font-semibold py-2 px-4 rounded-xl shadow-sm transition-all cursor-pointer hover:shadow-md"
            >
              <span>Create Product</span>
            </Link>
          </div>
        </div>


        <div className="flex flex-wrap items-center gap-3 bg-white p-4 border border-stone-200 rounded-2xl shadow-sm">
          <SearchInput />
          <CategoryFilter categories={categories} />
        </div>


        <div className="bg-white border border-stone-200 rounded-2xl shadow-sm overflow-hidden flex flex-col flex-1">
          {products.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50 text-stone-550 text-xs font-bold uppercase tracking-wider">
                    <th className="py-4 px-6">Product</th>
                    <th className="py-4 px-6 hidden sm:table-cell">Category</th>
                    <th className="py-4 px-6 text-right">Price</th>
                    <th className="py-4 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 bg-white">
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-stone-50/70 transition-colors group cursor-pointer"
                    >

                      <td className="py-3.5 px-6">
                        <Link href={`/products/${product.id}`} className="flex items-center gap-3">
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-stone-50 border border-stone-200 shrink-0">
                            {product.thumbnail ? (
                              <img
                                src={product.thumbnail}
                                alt={product.title}
                                className="object-cover w-full h-full group-hover:scale-105 transition-transform"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-stone-400">
                                <Box className="w-4 h-4" />
                              </div>
                            )}
                          </div>
                          <div>
                            <span className="font-semibold text-stone-850 group-hover:text-stone-900 transition-colors block text-sm">
                              {product.title}
                            </span>
                            <span className="text-[10px] text-stone-400 font-mono">
                              ID: {product.id}
                            </span>
                          </div>
                        </Link>
                      </td>


                      <td className="py-3.5 px-6 hidden sm:table-cell text-sm text-stone-700">
                        <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-stone-100 border border-stone-200 text-stone-600 capitalize">
                          {product.category.replace("-", " ")}
                        </span>
                      </td>

                      <td className="py-3.5 px-6 text-right font-semibold text-stone-850 text-sm">
                        ${product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>


                      <td className="py-3.5 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">

                          <Link
                            href={`/products/${product.id}`}
                            className="flex items-center gap-1 text-xs text-stone-600 hover:text-stone-900 bg-white hover:bg-stone-50 border border-stone-200 hover:border-stone-300 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer font-medium"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </Link>

                          <Link
                            href={`/products?${(() => {
                              const params = new URLSearchParams(resolvedParams as any);
                              params.set("edit", product.id.toString());
                              params.delete("create");
                              return params.toString();
                            })()}`}
                            className="flex items-center gap-1 text-xs text-stone-600 hover:text-stone-900 bg-white hover:bg-stone-50 border border-stone-200 hover:border-stone-300 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer font-medium"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </Link>


                          <DeleteButton productId={product.id} productName={product.title} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl text-stone-400 mb-4">
              </div>
              <h3 className="text-lg font-bold text-stone-900">No products found</h3>
            </div>
          )
          }


          <div className="mt-auto">
            <Pagination totalItems={total} itemsPerPage={ITEMS_PER_PAGE} />
          </div>
        </div >
      </main >


      <ProductModalController
        categories={categories}
        productToEdit={productToEdit}
        showCreate={create}
        showEdit={!!editId}
      />
    </div >
  );
}
