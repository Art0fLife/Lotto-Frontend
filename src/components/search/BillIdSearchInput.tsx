"use client";

import React from "react";

type BillIdSearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  onEnter?: () => void;
  label?: string;
  placeholder?: string;
  className?: string;
};

export default function BillIdSearchInput({
  value,
  onChange,
  onEnter,
  label = "Bill No.",
  placeholder = "Bill ID",
  className,
}: BillIdSearchInputProps) {
  return (
    <div className={className}>
      <label className="mb-1 block text-xs font-medium text-gray-600">{label}</label>
      <input
        type="number"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && onEnter?.()}
        className="h-10 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 outline-none transition focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10"
      />
    </div>
  );
}
