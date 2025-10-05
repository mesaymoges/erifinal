import { Suspense } from "react";
import AbstractSearch from "@/components/search/abstract-search";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, FileText } from "lucide-react";

export default function WorksResultsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50/30 to-white dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-950 p-6">
      <div className="w-full max-w-7xl mx-auto rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-emerald-950 dark:via-slate-900 dark:to-teal-950 shadow-lg p-6 sm:p-8">
        <div className="h-[3px] w-full rounded-t-2xl mb-6 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Search className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">Search Results</h1>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Keyword/topic search over Ethiopia-affiliated works (abstract/title).
          </p>
        </div>
        <Suspense fallback={<Skeleton className="h-12 w-full rounded-lg" />}>
          <AbstractSearch />
        </Suspense>
      </div>
    </div>
  );
}