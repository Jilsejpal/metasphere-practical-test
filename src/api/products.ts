import { cookies } from "next/headers";

export interface Product {
  id: number;
  title: string;
  category: string;
  brand: string;
  price: number;
  rating: number;
  stock: number;
  thumbnail: string;
}

export interface ProductDetail extends Product {
  description: string;
  images: string[];
}

const ITEMS_PER_PAGE = 10;

export async function getProductsData(searchParams: { q?: string | string[]; category?: string | string[]; page?: string | string[] }) {
  const q = (Array.isArray(searchParams.q) ? searchParams.q[0] : searchParams.q) || "";
  const category = (Array.isArray(searchParams.category) ? searchParams.category[0] : searchParams.category) || "";
  const pageParam = (Array.isArray(searchParams.page) ? searchParams.page[0] : searchParams.page) || "1";
  const page = parseInt(pageParam, 10) || 1;
  const skip = (page - 1) * ITEMS_PER_PAGE;

  const cookieStore = await cookies();

  const deletedIdsCookie = cookieStore.get("deleted_product_ids")?.value;
  let deletedIds: number[] = [];
  if (deletedIdsCookie) {
    try {
      deletedIds = JSON.parse(deletedIdsCookie);
    } catch (e) {
      deletedIds = [];
    }
  }

  const createdCookie = cookieStore.get("created_products")?.value;
  let createdList: Product[] = [];
  if (createdCookie) {
    try {
      createdList = JSON.parse(createdCookie);
    } catch (e) {
      createdList = [];
    }
  }

  const editedCookie = cookieStore.get("edited_products")?.value;
  let editedMap: Record<number, any> = {};
  if (editedCookie) {
    try {
      editedMap = JSON.parse(editedCookie);
    } catch (e) {
      editedMap = {};
    }
  }

  const processList = (list: Product[]) => {
    return list
      .filter((p) => !deletedIds.includes(p.id))
      .map((p) => {
        if (editedMap[p.id]) {
          return { ...p, ...editedMap[p.id] };
        }
        return p;
      });
  };

  let products: Product[] = [];
  let total = 0;

  try {
    if (category) {
      const url = `https://dummyjson.com/products/category/${category}?limit=0`;
      const res = await fetch(url, { next: { revalidate: 3600 } });
      if (!res.ok) throw new Error("Failed to fetch products by category");
      const data = await res.json();

      const apiList = (data.products || []) as Product[];
      const categoryCreated = createdList.filter((p) => p.category === category);

      let combined = [...categoryCreated, ...apiList];
      combined = processList(combined);

      if (q) {
        const queryLower = q.toLowerCase();
        combined = combined.filter(
          (p) =>
            p.title.toLowerCase().includes(queryLower) ||
            (p.brand && p.brand.toLowerCase().includes(queryLower))
        );
      }

      total = combined.length;
      products = combined.slice(skip, skip + ITEMS_PER_PAGE);
    }
    else if (q) {
      const url = `https://dummyjson.com/products/search?q=${encodeURIComponent(q)}&limit=100`;
      const res = await fetch(url, { next: { revalidate: 3600 } });
      if (!res.ok) throw new Error("Failed to search products");
      const data = await res.json();

      const apiList = (data.products || []) as Product[];
      let combined = [...createdList, ...apiList];
      combined = processList(combined);

      const queryLower = q.toLowerCase();
      combined = combined.filter(
        (p) =>
          p.title.toLowerCase().includes(queryLower) ||
          (p.brand && p.brand.toLowerCase().includes(queryLower))
      );

      total = combined.length;
      products = combined.slice(skip, skip + ITEMS_PER_PAGE);
    }
    else {
      const adjustedLimit = ITEMS_PER_PAGE + deletedIds.length;
      const url = `https://dummyjson.com/products?limit=${adjustedLimit}&skip=${skip}`;
      const res = await fetch(url, { next: { revalidate: 3600 } });
      if (!res.ok) throw new Error("Failed to fetch products");
      const data = await res.json();

      const apiList = (data.products || []) as Product[];

      let combined = skip === 0 ? [...createdList, ...apiList] : apiList;
      combined = processList(combined);

      products = combined.slice(0, ITEMS_PER_PAGE);
      total = (data.total || 0) + createdList.length - deletedIds.length;
    }
  } catch (err) {
    console.error("Error fetching products in API helper:", err);
  }

  return { products, total };
}

export async function getCategories() {
  let categories: string[] = [];
  try {
    const res = await fetch("https://dummyjson.com/products/category-list", { next: { revalidate: 3600 } });

    if (res.ok) {
      categories = await res.json();
    } else {
      const oldRes = await fetch("https://dummyjson.com/products/categories", { next: { revalidate: 3600 } });
      const oldData = await oldRes.json();
      categories = oldData.map((c: any) => typeof c === "string" ? c : c.slug);
    }
  } catch (e) {
    console.error("Error fetching categories in API helper:", e);
  }
  return categories;
}

export async function getProduct(id: string): Promise<ProductDetail | null> {
  const numericId = parseInt(id, 10);
  const cookieStore = await cookies();

  const createdCookie = cookieStore.get("created_products")?.value;
  if (createdCookie) {
    try {
      const createdList = JSON.parse(createdCookie) as ProductDetail[];
      const match = createdList.find((p) => p.id === numericId);
      if (match) {
        const editedCookie = cookieStore.get("edited_products")?.value;
        if (editedCookie) {
          const editedMap = JSON.parse(editedCookie);
          if (editedMap[numericId]) {
            return { ...match, ...editedMap[numericId] };
          }
        }
        return match;
      }
    } catch (e) {
      console.error("Error parsing created products for detail view:", e);
    }
  }

  try {
    const res = await fetch(`https://dummyjson.com/products/${id}`, {
      next: { revalidate: 3600 },
    });

    if (!res.ok) return null;
    const data = await res.json() as ProductDetail;

    const editedCookie = cookieStore.get("edited_products")?.value;
    if (editedCookie) {
      try {
        const editedMap = JSON.parse(editedCookie);
        if (editedMap[numericId]) {
          return { ...data, ...editedMap[numericId] };
        }
      } catch (e) {
        console.error("Error parsing products", e)
      }
    }

    return data;
  } catch (error) {
    console.error("Error fetching product detail in API helper:", error);
    return null;
  }
}
