"use client";

import React, { useEffect, useState } from "react";
import SelectField, { SelectOption } from "@/components/ui/SelectField";
import api from "@/lib/api";

type LottoTypeSearchSelectProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
};

export default function LottoTypeSearchSelect({
  value,
  onChange,
  label = "Type",
  placeholder = "-- เลือก Type --",
  className,
}: LottoTypeSearchSelectProps) {
  const [options, setOptions] = useState<SelectOption[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/api/tickets/categories");
        setOptions(
          response.data.map((category: { id: number; name: string }) => ({
            value: category.id,
            label: category.name,
          })),
        );
      } catch (error) {
        console.error("Failed to load lotto category options", error);
      }
    };

    fetchCategories();
  }, []);

  return (
    <SelectField
      label={label}
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      className={className}
    />
  );
}
