"use client";

import React, { useState, useEffect, useTransition } from "react";
import { X, Loader2 } from "lucide-react";
import { createProductAction, editProductAction } from "@/app/actions/products";

interface Product {
  id?: number;
  title: string;
  category: string;
  brand: string;
  price: number;
  rating: number;
  stock: number;
}

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  product?: Product | null;
}

export default function ProductFormModal({
  isOpen,
  onClose,
  categories,
  product,
}: ProductFormModalProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    brand: "",
    price: "",
    rating: "",
    stock: "",
  });

  const isEditMode = !!product;

  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title,
        category: product.category,
        brand: product.brand || "",
        price: product.price.toString(),
        rating: product.rating.toString(),
        stock: product.stock.toString(),
      });
    } else {
      setFormData({
        title: "",
        category: categories[0] || "",
        brand: "",
        price: "",
        rating: "4.5",
        stock: "50",
      });
    }
    setError(null);
  }, [product, categories, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const price = parseFloat(formData.price);
    const rating = parseFloat(formData.rating);
    const stock = parseInt(formData.stock, 10);

    if (isNaN(price) || price < 0) {
      setError("Price must be a positive number");
      return;
    }
    if (isNaN(rating) || rating < 0 || rating > 5) {
      setError("Rating must be between 0 and 5");
      return;
    }
    if (isNaN(stock) || stock < 0) {
      setError("Stock must be a non-negative integer");
      return;
    }

    startTransition(async () => {
      const payload = {
        title: formData.title,
        category: formData.category,
        brand: formData.brand,
        price,
        rating,
        stock,
      };

      let result;
      if (isEditMode && product?.id) {
        result = await editProductAction(product.id, payload);
      } else {
        result = await createProductAction(payload);
      }

      if (result.success) {
        onClose();
      } else {
        setError(result.error || "An error occurred. Please try again.");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/30 backdrop-blur-xs p-4">
      <div className="bg-white border border-stone-200 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden relative animate-fade-in">

        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-stone-50/50">
          <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
            {isEditMode ? (
              <>
                <span>Edit Product</span>
              </>
            ) : (
              <>
                <span>Create New Product</span>
              </>
            )}
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>


        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-2.5 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">

            <div className="col-span-2 space-y-1">
              <label className="text-xs font-bold text-stone-550 uppercase">
                Product Title
              </label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Leather Jacket"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-2 px-3 text-sm text-stone-900 placeholder-stone-450 focus:outline-none focus:ring-2 focus:ring-stone-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-550 uppercase">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-2 px-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-500"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1).replace("-", " ")}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-550 uppercase">
                Brand
              </label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                placeholder="e.g. Zara"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-2 px-3 text-sm text-stone-900 placeholder-stone-450 focus:outline-none focus:ring-2 focus:ring-stone-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-550 uppercase">
                Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                name="price"
                required
                value={formData.price}
                onChange={handleChange}
                placeholder="e.g. 59.99"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-2 px-3 text-sm text-stone-900 placeholder-stone-450 focus:outline-none focus:ring-2 focus:ring-stone-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-550 uppercase">
                Stock Quantity
              </label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                placeholder="e.g. 15"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-2 px-3 text-sm text-stone-900 placeholder-stone-450 focus:outline-none focus:ring-2 focus:ring-stone-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100 mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="py-2 px-4 border border-stone-200 text-stone-700 bg-white hover:bg-stone-50 rounded-xl text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="py-2 px-4 bg-stone-900 hover:bg-stone-850 text-white rounded-xl text-sm font-semibold transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span>Save Product</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
