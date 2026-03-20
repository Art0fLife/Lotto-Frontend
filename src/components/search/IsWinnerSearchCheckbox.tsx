"use client";

import React from "react";

type IsWinnerCheckboxProps = {
  isWinner: boolean;
  onChange: (isWinner: boolean) => void;
  label?: string;
  className?: string;
  disabled?: boolean;
};

export default function IsWinnerSearchCheckbox({
  isWinner,
  onChange,
  label = "เฉพาะรายการที่ถูกรางวัล",
  className,
  disabled = false,
}: IsWinnerCheckboxProps) {
  return (
    <div className={className}>
      <label className="flex h-10 cursor-pointer items-center gap-2 bg-white text-sm text-gray-800">
        <br />
        <input
          type="checkbox"
          checked={isWinner}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500/20"
        />
        <span className={disabled ? "text-gray-400" : "text-gray-700"}>{label}</span>
      </label>
    </div>
  );
}
