import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col items-center justify-center p-4 text-center">
      <div className="p-4 bg-red-50 border border-red-100 text-red-500 rounded-full mb-6">
        <AlertTriangle className="w-12 h-12" />
      </div>
      <h1 className="text-4xl font-black text-stone-900 tracking-tight">404</h1>
      <h2 className="text-xl font-bold text-stone-850 mt-2">Page Not Found</h2>
      <p className="text-stone-500 text-sm max-w-sm mt-2">
        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
      </p>
      <Link
        href="/products"
        className="mt-8 inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2.5 px-5 rounded-xl shadow-sm transition-all cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Catalog</span>
      </Link>
    </div>
  );
}
