"use client";

import React, { useState, useTransition } from "react";
import { Trash2, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { deleteProductAction } from "@/app/actions/products";

interface DeleteButtonProps {
  productId: number;
  productName: string;
}

export default function DeleteButton({ productId, productName }: DeleteButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!confirm(`Are you sure you want to delete "${productName}"?`)) {
      return;
    }

    startTransition(async () => {
      const result = await deleteProductAction(productId);
      if (result.success) {
        setToast({
          type: "success",
          message: `"${productName}" successfully deleted!`,
        });
        setTimeout(() => setToast(null), 3000);
      } else {
        setToast({
          type: "error",
          message: result.error || "Failed to delete product.",
        });
        setTimeout(() => setToast(null), 4000);
      }
    });
  };

  return (
    <>
      <button
        onClick={handleDelete}
        disabled={isPending}
        className="flex items-center gap-1 text-xs text-stone-600 hover:text-red-600 bg-white hover:bg-red-50 border border-stone-200 hover:border-red-200 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer font-medium disabled:opacity-50"
        title={`Delete ${productName}`}
      >
        {isPending ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-red-500" />
        ) : (
          <Trash2 className="w-3.5 h-3.5" />
        )}
      </button>

      {isPending && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-stone-900/20 backdrop-blur-xs">
          <div className="bg-white border border-stone-200 p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-stone-700" />
            <p className="text-sm font-semibold text-stone-900">Deleting {productName}...</p>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-white border border-stone-200 text-stone-900 px-4 py-3.5 rounded-xl shadow-2xl animate-fade-in-up max-w-sm">
          {toast.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          )}
          <span className="text-sm font-semibold">{toast.message}</span>
        </div>
      )}
    </>
  );
}
