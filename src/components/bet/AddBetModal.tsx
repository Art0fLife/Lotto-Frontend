"use client";

import { useEffect, useRef, useState } from "react";
import api from "@/lib/api";
import { useToast } from "@/components/ui/ToastContext";

type BetType = "two_digit" | "three_digit" | "running";

type RowInput = {
  betType: BetType;
  input1: string;
  input2: string;
  input3: string;
};

type AddBetModalProps = {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
};

const TYPE_LABEL: Record<BetType, string> = {
  two_digit: "เลข 2 ตัว",
  three_digit: "เลข 3 ตัว",
  running: "เลขวิ่ง",
};

const INPUT_LABELS: Record<BetType, { input2: string; input3: string }> = {
  two_digit: { input2: "2 ตัวบน", input3: "2 ตัวล่าง" },
  three_digit: { input2: "3 ตัวบน", input3: "3 ตัวโต๊ด" },
  running: { input2: "วิ่งบน", input3: "วิ่งล่าง" },
};

const DEFAULT_BET_TYPE: BetType = "two_digit";

export default function AddBetModal({ open, onClose, onSaved }: AddBetModalProps) {
  const toast = useToast();
  const [betType, setBetType] = useState<BetType>(DEFAULT_BET_TYPE);
  const [rows, setRows] = useState<RowInput[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const input1Refs = useRef<Array<HTMLInputElement | null>>([]);
  const pendingFocusIndexRef = useRef<number | null>(null);

  const resetForm = () => {
    setBetType(DEFAULT_BET_TYPE);
    setRows([]);
    setIsSaving(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open]);

  useEffect(() => {
    const pendingFocusIndex = pendingFocusIndexRef.current;
    if (pendingFocusIndex === null) return;

    input1Refs.current[pendingFocusIndex]?.focus();
    pendingFocusIndexRef.current = null;
  }, [rows]);

  if (!open) return null;

  const onTypeChange = (type: BetType) => {
    setBetType(type);
    addRow(type);
  };

  const onRowChange = (index: number, key: keyof RowInput, value: string) => {
    setRows((prev) => {
      const next = [...prev];
      if (key === "input1") {
        const sanitized = value.replace(/\D/g, "").slice(0, 3);
        next[index] = { ...next[index], [key]: sanitized };
      } else if (key === "input2" || key === "input3") {
        // amounts: integers only, any length
        const sanitized = value.replace(/\D/g, "");
        next[index] = { ...next[index], [key]: sanitized };
      } else if (key !== "betType") {
        next[index] = { ...next[index], [key]: value };
      }
      return next;
    });
  };

  const addRow = (type: BetType = betType) => {
    pendingFocusIndexRef.current = rows.length;
    setRows((prev) => [...prev, { betType: type, input1: "", input2: "", input3: "" }]);
  };

  const removeRow = (index: number) => {
    setRows((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const validate = () => {
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      const hasInput1 = row.input1.trim().length > 0;
      const hasInput2 = row.input2.trim().length > 0;
      const hasInput3 = row.input3.trim().length > 0;
      // input1 required; at least one of input2 or input3 required
      if (!hasInput1) return `แถวที่ ${i + 1}: กรุณากรอกหมายเลข`;

      // input1 must be 1-3 digit number depending on bet type
      const input1Length = row.betType === "two_digit" ? 2 : row.betType === "three_digit" ? 3 : 1;
      if (row.input1.length !== input1Length) return `แถวที่ ${i + 1}: หมายเลขต้อง${input1Length}หลักเท่านั้น`;

      if (!hasInput2 && !hasInput3) return `แถวที่ ${i + 1}: กรุณากรอกจำนวนสำหรับบนหรือจำนวนสำหรับล่างอย่างน้อย 1 ช่อง`;
      if (hasInput2) {
        const n = Number(row.input2);
        if (!Number.isFinite(n) || !Number.isInteger(n) || n <= 0) return `แถวที่ ${i + 1}: จำนวนบนต้องเป็นจำนวนเต็มบวก`;
      }
      if (hasInput3) {
        const n = Number(row.input3);
        if (!Number.isFinite(n) || !Number.isInteger(n) || n <= 0) return `แถวที่ ${i + 1}: จำนวนล่างต้องเป็นจำนวนเต็มบวก`;
      }
    }
    return null;
  };

  const handleSave = async () => {
    const err = validate();
    if (err) {
      toast.show("error", err);
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        rows: rows.map((row) => ({
          betType: row.betType,
          input1: row.input1 || undefined,
          input2: row.input2 ? Number(row.input2) : undefined,
          input3: row.input3 ? Number(row.input3) : undefined,
        })),
      };

      await api.post("/api/bets/create-from-modal", payload);
      toast.show("success", "บันทึกรายการเดิมพันสำเร็จ");
      onSaved();
      handleClose();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      toast.show("error", Array.isArray(message) ? message[0] : message || "บันทึกรายการไม่สำเร็จ");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed left-0 right-0 bottom-0 z-[100000] flex items-start justify-center bg-black/40 px-4 py-6"
      style={{ top: 80 }}
    >
      <div className="w-full max-w-5xl rounded-xl bg-white shadow-xl overflow-hidden max-h-[86vh]">
        <div className="max-h-[78vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Add Bet Modal</h2>
              <p className="text-sm text-gray-500">เลือกรูปแบบการเดิมพันและกรอกข้อมูลได้หลายแถว</p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
            >
              ปิด
            </button>
          </div>

          <div className="space-y-4 px-6 py-5">
            <div className="flex flex-wrap gap-2">
              {(["two_digit", "three_digit", "running"] as BetType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => onTypeChange(type)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium border border-gray-300 text-gray-700 hover:bg-brand-50 cursor-pointer
                    `}
                >
                  {TYPE_LABEL[type]}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {rows.map((row, index) => (
                <div key={`row-${index}`} className="rounded-lg border border-gray-200 bg-white p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-700">แถวที่ {index + 1} {TYPE_LABEL[row.betType]}</span>
                    <div className="flex items-center gap-2">
                      {/* <button
                        type="button"
                        onClick={() => addRow()}
                        className="h-8 w-8 rounded-lg border border-gray-300 text-lg text-gray-700 hover:bg-gray-50"
                        title="เพิ่มแถว"
                      >
                        +
                      </button> */}
                      <button
                        type="button"
                        onClick={() => removeRow(index)}
                        className="h-8 w-8 rounded-lg border border-gray-300 text-lg text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                        title="ลบแถว"
                      // disabled={rows.length === 1}
                      >
                        −
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-gray-600">หมายเลข</label>
                      <input
                        ref={(element) => {
                          input1Refs.current[index] = element;
                        }}
                        value={row.input1}
                        onChange={(e) => onRowChange(index, "input1", e.target.value)}
                        placeholder="0"
                        maxLength={(row.betType === "two_digit" && 2) || (row.betType === "three_digit" && 3) || 3}
                        className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/15"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-gray-600">{INPUT_LABELS[row.betType].input2}</label>
                      <input
                        value={row.input2}
                        onChange={(e) => onRowChange(index, "input2", e.target.value)}
                        placeholder="0"
                        className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/15"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-gray-600">{INPUT_LABELS[row.betType].input3}</label>
                      <input
                        value={row.input3}
                        onChange={(e) => onRowChange(index, "input3", e.target.value)}
                        placeholder="0"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();

                            const rawValue = e.currentTarget.value.trim();
                            const amount = Number(rawValue);
                            if (!rawValue || !Number.isInteger(amount) || amount <= 0) {
                              toast.show("error", `แถวที่ ${index + 1}: ${INPUT_LABELS[row.betType].input3}ต้องเป็นจำนวนเต็มบวก`);
                              return;
                            }

                            addRow(row.betType);
                          }
                        }}
                        className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/15"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
        <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            disabled={isSaving}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={rows.length === 0 || isSaving}
            onClick={handleSave}
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
