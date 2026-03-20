"use client";

import React, { useEffect, useRef, useState } from "react";
import TicketSearchSelect from "@/components/search/TicketSearchSelect";
import AdminSearchSelect from "@/components/search/AdminSearchSelect";
import BillIdSearchInput from "@/components/search/BillIdSearchInput";
import IsWinnerSearchCheckbox from "@/components/search/IsWinnerSearchCheckbox";

export type BillSearchFilters = {
  ticketId: string;
  adminIdFilter: string;
  billId: string;
  isWinner: boolean;
};

const EMPTY_FILTERS: BillSearchFilters = {
  ticketId: "",
  adminIdFilter: "",
  billId: "",
  isWinner: false,
};

type Props = {
  isSuperadmin: boolean;
  onSearch: (filters: BillSearchFilters) => void;
};

export default function BillSearchForm({ isSuperadmin, onSearch }: Props) {
  const [filters, setFilters] = useState<BillSearchFilters>(EMPTY_FILTERS);
  const shouldAutoSearchRef = useRef(true);

  const set = (key: keyof BillSearchFilters, value: string | boolean) => {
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
        <TicketSearchSelect value={filters.ticketId} onChange={(value) => set("ticketId", value)} />

        {isSuperadmin && (
          <AdminSearchSelect
            value={filters.adminIdFilter}
            onChange={(value) => set("adminIdFilter", value)}
          />
        )}

        <BillIdSearchInput
          value={filters.billId}
          onChange={(value) => set("billId", value)}
          onEnter={handleSearch}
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