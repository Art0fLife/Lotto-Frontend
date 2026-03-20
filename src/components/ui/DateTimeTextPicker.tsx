"use client";

import React, { useRef } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
};

export default function DateTimeTextPicker({
  value,
  onChange,
  placeholder = "YYYY-MM-DD HH:mm",
  ariaLabel = "Open date time picker",
  className,
}: Props) {
  const pickerRef = useRef<HTMLInputElement | null>(null);

  const openPicker = () => {
    const picker = pickerRef.current;
    if (!picker) return;

    if (typeof picker.showPicker === "function") {
      picker.showPicker();
      return;
    }

    picker.focus();
    picker.click();
  };

  const textValue = value ? value.replace("T", " ") : "";

  return (
    <div className={className ?? "relative"}>
      <input
        type="text"
        readOnly
        value={textValue}
        placeholder={placeholder}
        onClick={openPicker}
        className="h-10 w-full cursor-pointer rounded-lg border border-gray-300 px-3 pr-10 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20"
      />
      <input
        ref={pickerRef}
        type="datetime-local"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pointer-events-none absolute left-0 top-0 h-0 w-0 opacity-0"
        tabIndex={-1}
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={openPicker}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
        aria-label={ariaLabel}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      </button>
    </div>
  );
}
