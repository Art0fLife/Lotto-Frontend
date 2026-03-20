"use client";

import React, { useEffect, useRef, useState } from "react";
import TicketSearchSelect from "@/components/search/TicketSearchSelect";
import AdminSearchSelect from "@/components/search/AdminSearchSelect";
import BetCodeSearchInput from "@/components/search/BetCodeSearchInput";
import BillIdSearchInput from "@/components/search/BillIdSearchInput";
import LottoTypeSearchSelect from "@/components/search/LottoTypeSearchSelect";
import IsWinnerSearchCheckbox from "@/components/search/IsWinnerSearchCheckbox";

export type BetSearchFilters = {
  ticketId: string;
  adminIdFilter: string;
  code: string;
  billId: string;
  lottoCategoryId: string;
  isWinner: boolean;
};

const EMPTY_FILTERS: BetSearchFilters = {
  ticketId: "",
  adminIdFilter: "",
  code: "",
  billId: "",
  lottoCategoryId: "",
  isWinner: false,
};

type Props = {
  isSuperadmin: boolean;
  onSearch: (filters: BetSearchFilters) => void;
};

export default function BetSearchForm({ isSuperadmin, onSearch }: Props) {
  const [filters, setFilters] = useState<BetSearchFilters>(EMPTY_FILTERS);
  const shouldAutoSearchRef = useRef(true);

  const set = (key: keyof BetSearchFilters, value: string | boolean) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    if (!shouldAutoSearchRef.current) return;
    if (!filters.ticketId) return;

    shouldAutoSearchRef.current = false;
    onSearch(filters);
  }, [filters, onSearch]);

  const handleSearch = () => {
    shouldAutoSearchRef.current = false;
    onSearch(filters);
  };

  const handleClear = () => {
    shouldAutoSearchRef.current = true;
    setFilters(EMPTY_FILTERS);
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <TicketSearchSelect value={filters.ticketId} onChange={(v) => set("ticketId", v)} />

        {isSuperadmin && (
          <AdminSearchSelect value={filters.adminIdFilter} onChange={(v) => set("adminIdFilter", v)} />
        )}

        <BetCodeSearchInput value={filters.code} onChange={(v) => set("code", v)} onEnter={handleSearch} />

        <BillIdSearchInput value={filters.billId} onChange={(v) => set("billId", v)} onEnter={handleSearch} />

        <LottoTypeSearchSelect
          value={filters.lottoCategoryId}
          onChange={(v) => set("lottoCategoryId", v)}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <IsWinnerSearchCheckbox
          isWinner={filters.isWinner}
          onChange={(isWinner) => set("isWinner", isWinner)}
          disabled={!filters.ticketId}
        />
      </div>
      <div className="mt-3 flex gap-3">
        <button
          type="button"
          onClick={handleSearch}
          className="rounded-lg bg-brand-500 px-6 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          Search
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="rounded-lg border border-gray-300 bg-white px-6 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
