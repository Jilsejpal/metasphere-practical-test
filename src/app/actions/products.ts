"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function deleteProductAction(productId: number) {
  try {
    console.log(productId, "productId");

    const res = await fetch(`https://dummyjson.com/products/${productId}`, {
      method: "DELETE",
    });

    console.log("res", res);

    if (!res.ok) {
      return { success: false, error: "Failed to delete product from API" };
    }

    const data = await res.json();

    const cookieStore = await cookies();
    const deletedCookie = cookieStore.get("deleted_product_ids")?.value;
    let deletedIds: number[] = [];

    if (deletedCookie) {
      try {
        deletedIds = JSON.parse(deletedCookie);
      } catch (e) {
        deletedIds = [];
      }
    }

    if (!deletedIds.includes(productId)) {
      deletedIds.push(productId);
    }

    cookieStore.set("deleted_product_ids", JSON.stringify(deletedIds), {
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    revalidatePath("/products");

    return { success: true, product: data };
  } catch (error: any) {
    console.error("Delete action error:", error);
    return { success: false, error: "An unexpected error occurred." };
  }
}

export async function createProductAction(productData: {
  title: string;
  category: string;
  brand: string;
  price: number;
  rating: number;
  stock: number;
}) {
  try {
    const res = await fetch("https://dummyjson.com/products/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productData),
    });

    console.log("res create prod", res);


    if (!res.ok) {
      return { success: false, error: "Failed to create product via API" };
    }

    const data = await res.json();
    const cookieStore = await cookies();
    const createdCookie = cookieStore.get("created_products")?.value;
    let createdList: any[] = [];

    if (createdCookie) {
      try {
        createdList = JSON.parse(createdCookie);
      } catch (e) {
        createdList = [];
      }
    }

    const newProduct = {
      ...productData,
      id: data.id + createdList.length + 100,
      thumbnail: "",
    };

    createdList.push(newProduct);

    cookieStore.set("created_products", JSON.stringify(createdList), {
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    revalidatePath("/products");

    return { success: true, product: newProduct };
  } catch (error) {
    console.error("Create product action error:", error);
    return { success: false, error: "An unexpected error occurred." };
  }
}

export async function editProductAction(
  productId: number,
  productData: {
    title: string;
    category: string;
    brand: string;
    price: number;
    rating: number;
    stock: number;
  }
) {
  try {
    if (productId <= 208) {
      const res = await fetch(`https://dummyjson.com/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData),
      });

      if (!res.ok) {
        return { success: false, error: "Failed to update product via API" };
      }
    }

    const cookieStore = await cookies();
    const editedCookie = cookieStore.get("edited_products")?.value;
    let edited: Record<number, any> = {};

    if (editedCookie) {
      try {
        edited = JSON.parse(editedCookie);
      } catch (e) {
        edited = {};
      }
    }

    edited[productId] = {
      ...productData,
      id: productId,
    };

    cookieStore.set("edited_products", JSON.stringify(edited), {
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);

    return { success: true, product: edited[productId] };
  } catch (error) {
    console.error("Edit product action error:", error);
    return { success: false, error: "An unexpected error occurred." };
  }
}

