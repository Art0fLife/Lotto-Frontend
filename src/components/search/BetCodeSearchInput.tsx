"use client";

import React from "react";

type BetCodeSearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  onEnter?: () => void;
  label?: string;
  placeholder?: string;
  className?: string;
};

export default function BetCodeSearchInput({
  value,
  onChange,
  onEnter,
  label = "Number",
  placeholder = "เลขที่แทง",
  className,
}: BetCodeSearchInputProps) {
  return (
    <div className={className}>
      <label className="mb-1 block text-xs font-medium text-gray-600">{label}</label>
      <input
        type="text"
        inputMode="numeric"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 3))}
        maxLength={3}
        onKeyDown={(event) => event.key === "Enter" && onEnter?.()}
        className="h-10 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 outline-none transition focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10"
      />
    </div>
  );
}
