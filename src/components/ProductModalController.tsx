"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import ProductFormModal from "./ProductFormModal";

interface Product {
  id?: number;
  title: string;
  category: string;
  brand: string;
  price: number;
  rating: number;
  stock: number;
}

interface ProductModalControllerProps {
  categories: string[];
  productToEdit?: Product | null;
  showCreate: boolean;
  showEdit: boolean;
}

export default function ProductModalController({
  categories,
  productToEdit,
  showCreate,
  showEdit,
}: ProductModalControllerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleClose = () => {

    const params = new URLSearchParams(searchParams.toString());
    params.delete("create");
    params.delete("edit");
    router.push(`${pathname}?${params.toString()}`);
  };

  const isOpen = showCreate || showEdit;

  return (
    <>
      <ProductFormModal
        isOpen={isOpen}
        onClose={handleClose}
        categories={categories}
        product={showEdit ? productToEdit : null}
      />
    </>
  );
}
