import { ReactNode, useEffect, useState } from "react";

type PaginationProps = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  limitOptions?: number[];
  showLimitSelector?: boolean;
  limitLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  rangeLabel?: (from: number, to: number, total: number) => ReactNode;
  className?: string;
};

const getVisiblePages = (currentPage: number, totalPages: number) => {
  if (totalPages <= 20) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const siblingCount = 2; // pages to show on each side of current

  const left = Math.max(2, currentPage - siblingCount);
  const right = Math.min(totalPages - 1, currentPage + siblingCount);

  const pages: number[] = [1];

  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }

  pages.push(totalPages);

  return pages;
};

export default function Pagination({
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
  limitOptions = [10, 20, 50, 100],
  showLimitSelector = false,
  limitLabel = "Rows",
  prevLabel = "Previous",
  nextLabel = "Next",
  rangeLabel,
  className = "",
}: PaginationProps) {
  if (totalPages <= 0) return null;

  const from = total > 0 ? (page - 1) * limit + 1 : 0;
  const to = total > 0 ? Math.min(page * limit, total) : 0;
  const visiblePages = getVisiblePages(page, totalPages);

  const defaultRangeLabel = (
    <span>
      Showing <span className="font-medium">{from}</span> to <span className="font-medium">{to}</span> of{" "}
      <span className="font-medium">{total}</span> results
    </span>
  );

  const goToPage = (targetPage: number) => {
    if (targetPage < 1 || targetPage > totalPages || targetPage === page) return;
    onPageChange(targetPage);
  };

  const [gotoValue, setGotoValue] = useState<string>(String(page));

  // keep goto input in sync with current page
  useEffect(() => {
    setGotoValue(String(page));
  }, [page]);

  const submitGoto = () => {
    const n = Number(gotoValue);
    if (!Number.isInteger(n)) return;
    goToPage(n);
  };

  const handleLimitChange = (nextLimit: number) => {
    if (!onLimitChange || nextLimit === limit) return;
    onLimitChange(nextLimit);
  };

  return (
    <div className={`flex flex-col gap-3 border-t border-gray-200 px-6 py-3 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <p className="text-sm text-gray-500">{rangeLabel ? rangeLabel(from, to, total) : defaultRangeLabel}</p>

      <div className="flex flex-wrap items-center gap-2">
        {showLimitSelector && onLimitChange && (
          <label className="mr-2 flex items-center gap-2 text-sm text-gray-600">
            <span>{limitLabel}</span>
            <select
              value={limit}
              onChange={(e) => handleLimitChange(Number(e.target.value))}
              className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-700 outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/10"
            >
              {limitOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        )}

        <button
          type="button"
          disabled={page <= 1}
          onClick={() => goToPage(page - 1)}
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40"
        >
          {prevLabel}
        </button>

        {visiblePages.map((visiblePage, index) => {
          const prevPage = visiblePages[index - 1];
          const hasGap = index > 0 && prevPage !== visiblePage - 1;

          return (
            <div key={`group-${visiblePage}`} className="flex items-center gap-2">
              {hasGap && <span className="px-1 text-sm text-gray-400">...</span>}
              <button
                type="button"
                onClick={() => goToPage(visiblePage)}
                className={`min-w-[40px] rounded-lg px-3 py-1.5 text-sm font-medium ${
                  page === visiblePage
                    ? "bg-brand-500 text-white"
                    : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                {visiblePage}
              </button>
            </div>
          );
        })}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => goToPage(page + 1)}
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40"
        >
          {nextLabel}
        </button>

        {totalPages > 20 && (
          <div className="ml-2 flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={totalPages}
              value={gotoValue}
              onChange={(e) => setGotoValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitGoto()}
              className="w-20 rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-700 outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/10"
            />
            <button
              type="button"
              onClick={submitGoto}
              className="rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-medium text-white hover:brightness-110"
            >
              Go
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
