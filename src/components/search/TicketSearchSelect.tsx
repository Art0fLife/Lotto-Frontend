"use client";

import React, { useEffect, useState } from "react";
import SelectField, { SelectOption } from "@/components/ui/SelectField";
import api from "@/lib/api";

type TicketSearchSelectProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
  autoSelectFirst?: boolean;
};

export default function TicketSearchSelect({
  value,
  onChange,
  label = "งวดที่",
  placeholder = "-- เลือกงวด --",
  className,
  autoSelectFirst = true,
}: TicketSearchSelectProps) {
  const [options, setOptions] = useState<SelectOption[]>([]);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
          const response = await api.get("/api/tickets/options");
          setOptions(
            response.data.map((ticket: { id: number; title: string }) => ({
              value: String(ticket.id),
              label: ticket.title,
            })),
          );
      } catch (error) {
        console.error("Failed to load ticket options", error);
      }
    };

    fetchTickets();
  }, []);

  useEffect(() => {
    if (!autoSelectFirst) return;
    if (options.length === 0) return;
    const firstValue = String(options[0].value);
    const isValueInOptions = options.some((o) => String(o.value) === String(value));
    if (!isValueInOptions && firstValue !== String(value)) {
      onChange(firstValue);
    }
  }, [options, value, onChange, autoSelectFirst]);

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
