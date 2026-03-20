"use client";

import React, { useEffect, useState } from "react";
import SelectField, { SelectOption } from "@/components/ui/SelectField";
import api from "@/lib/api";

type AdminSearchSelectProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
};

export default function AdminSearchSelect({
  value,
  onChange,
  label = "User",
  placeholder = "-- เลือก User --",
  className,
}: AdminSearchSelectProps) {
  const [options, setOptions] = useState<SelectOption[]>([]);

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const response = await api.get("/api/admins/options");
        setOptions(
          response.data.map((admin: { id: number; name: string }) => ({
            value: admin.id,
            label: admin.name,
          })),
        );
      } catch (error) {
        console.error("Failed to load admin options", error);
      }
    };

    fetchAdmins();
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
