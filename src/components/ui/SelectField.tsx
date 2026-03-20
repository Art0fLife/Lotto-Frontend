"use client";

import React from "react";

export type SelectOption = {
  value: string | number;
  label: string;
};

type Props = {
  label?: string;
  value: string | number;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
};

export default function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "-- เลือก --",
  className,
  disabled,
}: Props) {
  return (
    <div className={className}>
      {label && (
        <label className="mb-1 block text-xs font-medium text-gray-600">{label}</label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 outline-none transition focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 disabled:bg-gray-50 disabled:text-gray-400"
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
