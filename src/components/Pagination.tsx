"use client";

import { useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

interface PaginationProps {
  totalItems: number;
  itemsPerPage: number;
}

export default function Pagination({ totalItems, itemsPerPage }: PaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const currentPage = parseInt(searchParams.get("page") || "1", 10);
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-stone-250 bg-stone-50/40 px-4 py-3 sm:px-6 rounded-b-2xl">
      <div className="sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-stone-500">
            <span className="font-semibold text-stone-900">{Math.min(totalItems, (currentPage - 1) * itemsPerPage + 1)}</span> to{" "}
            <span className="font-semibold text-stone-900">{Math.min(totalItems, currentPage * itemsPerPage)}</span> of{" "}
            <span className="font-semibold text-stone-900">{totalItems}</span> results
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isPending && <Loader2 className="w-4 h-4 animate-spin text-stone-600" />}
          <nav className="isolate inline-flex -space-x-px rounded-lg shadow-sm" aria-label="Pagination">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1 || isPending}
              className="relative inline-flex items-center rounded-l-lg border border-stone-200 bg-white px-2.5 py-2 text-stone-500 hover:bg-stone-50 hover:text-stone-950 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <span className="sr-only">Previous</span>
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }).map((_, index) => {
              const pageNumber = index + 1;
              const isCurrent = pageNumber === currentPage;

              if (
                totalPages > 6 &&
                pageNumber !== 1 &&
                pageNumber !== totalPages &&
                Math.abs(pageNumber - currentPage) > 1
              ) {
                if (pageNumber === 2 || pageNumber === totalPages - 1) {
                  return (
                    <span
                      key={pageNumber}
                      className="relative inline-flex items-center border border-stone-200 bg-white px-3.5 py-2 text-sm font-semibold text-stone-400"
                    >
                      ...
                    </span>
                  );
                }
                return null;
              }
              return (
                <button
                  key={pageNumber}
                  onClick={() => goToPage(pageNumber)}
                  disabled={isPending}
                  className={`relative inline-flex items-center border px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${isCurrent
                    ? "z-10 bg-stone-900 border-stone-900 text-white"
                    : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50 hover:text-stone-950"
                    }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages || isPending}
              className="relative inline-flex items-center rounded-r-lg border border-stone-200 bg-white px-2.5 py-2 text-stone-500 hover:bg-stone-50 hover:text-stone-950 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <span className="sr-only">Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}
