"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/api";
import { formatAmount } from "@/lib/format";
import { useToast } from "@/components/ui/ToastContext";

type BetType = "two_digit" | "three_digit" | "running";

type BetPosition = "top" | "bottom";

type BillDetail = {
  id: number;
  adminId: number;
  adminName: string;
  ticketId: number;
  ticketTitle: string;
  ticketStatus: number | 0;
  totalAmount: number;
  totalWinner: number;
  bets?: BetItem[];
};

type BetItem = {
  id: string;
  billId: string;
  rowNumber: number;
  lottoCategoryId: number;
  categoryName?: string | null;
  code: string;
  amount: number;
};

type BetRow = {
  rowNumber: number;
  betType: BetType;
  input1: string;
  input2: string;
  input3: string;
};

const INPUT_LABELS: Record<BetType, { input2: string; input3: string }> = {
  two_digit: { input2: "2ตัวบน", input3: "2ตัวล่าง" },
  three_digit: { input2: "3ตัวบน", input3: "3ตัวโต๊ด" },
  running: { input2: "วิ่งบน", input3: "วิ่งล่าง" },
};

const CATEGORY_MAP: Record<number, { betType: BetType; position: BetPosition }> = {
  1: { betType: "two_digit", position: "top" },
  2: { betType: "two_digit", position: "bottom" },
  3: { betType: "three_digit", position: "top" },
  5: { betType: "three_digit", position: "bottom" },
  6: { betType: "running", position: "top" },
  7: { betType: "running", position: "bottom" },
};

function fallbackTypeFromCode(code: string): BetType {
  if (code.length === 1) return "running";
  if (code.length === 2) return "two_digit";
  return "three_digit";
}

function inferMetaFromBet(item: BetItem): { betType: BetType; position: BetPosition } {
  const fromId = CATEGORY_MAP[item.lottoCategoryId];
  if (fromId) return fromId;

  const name = (item.categoryName || "").toLowerCase();
  const position: BetPosition = name.includes("ล่าง") || name.includes("โต๊ด") ? "bottom" : "top";
  return {
    betType: fallbackTypeFromCode(String(item.code || "")),
    position,
  };
}

function mapBetsToRows(items: BetItem[]): BetRow[] {
  const grouped = new Map<number, BetRow>();

  items.forEach((item) => {
    const rowNumber = Number(item.rowNumber);
    const meta = inferMetaFromBet(item);
    const existing = grouped.get(rowNumber);

    if (!existing) {
      grouped.set(rowNumber, {
        rowNumber,
        betType: meta.betType,
        input1: String(item.code ?? ""),
        input2: meta.position === "top" ? String(item.amount ?? "") : "",
        input3: meta.position === "bottom" ? String(item.amount ?? "") : "",
      });
      return;
    }

    const nextType = existing.betType === meta.betType ? existing.betType : meta.betType;
    grouped.set(rowNumber, {
      ...existing,
      betType: nextType,
      input1: existing.input1 || String(item.code ?? ""),
      input2: meta.position === "top" ? String(item.amount ?? "") : existing.input2,
      input3: meta.position === "bottom" ? String(item.amount ?? "") : existing.input3,
    });
  });

  return [...grouped.values()].sort((a, b) => a.rowNumber - b.rowNumber);
}

export default function BillFormPage() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const id = params?.get("id");
  const numericId = Number(id);
  const hasValidId = Number.isInteger(numericId) && numericId > 0;
  const [loading, setLoading] = useState(false);
  const [bill, setBill] = useState<BillDetail | null>(null);
  const [rows, setRows] = useState<BetRow[]>([]);

  useEffect(() => {
    const fetchBillAndBets = async () => {
      if (!hasValidId) {
        toast.show("error", "ไม่พบ bill id");
        return;
      }

      setLoading(true);
      try {
        const billRes = await api.get(`/api/bills/${numericId}/bets`);
        const billData: BillDetail | null = billRes.data || null;

        setBill(billData);
        const betItems: BetItem[] = billData?.bets || [];
        setRows(mapBetsToRows(betItems));
      } catch (e) {
        console.error(e);
        toast.show("error", "โหลดข้อมูลไม่สำเร็จ");
      } finally {
        setLoading(false);
      }
    };

    fetchBillAndBets();
  }, [hasValidId, numericId, toast]);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-2.5 px-2.5 py-3 sm:space-y-3 sm:px-3 sm:py-3.5 lg:px-4 lg:py-4">
      <div>
        <h1 className="text-[clamp(1.12rem,1.7vw,1.45rem)] font-semibold text-gray-900">Bill Detail</h1>
        <p className="mt-1 text-[clamp(0.78rem,0.95vw,0.88rem)] text-gray-500">
          {hasValidId ? `Bill #${numericId}` : "ไม่พบเลขบิล"}
        </p>
        {bill && (
          <>
            <p className="mt-1 text-[clamp(0.78rem,0.95vw,0.88rem)] text-black">
              งวด {bill.ticketTitle}
            </p>
            <p className="mt-1 text-[clamp(0.78rem,0.95vw,0.88rem)] text-black">
              โดย: {bill.adminName}
            </p>
            <p className="mt-1 text-[clamp(0.78rem,0.95vw,0.88rem)] text-black">
              ยอดแทงรวม: {formatAmount(bill.totalAmount)}
            </p>
            {bill.ticketStatus && bill.ticketStatus === 3 && (
              <p className="mt-1 text-[clamp(0.78rem,0.95vw,0.88rem)] text-black">
                ยอดถูกรางวัล: {formatAmount(bill.totalWinner)}
              </p>
            )}
          </>
        )}
      </div>

      {loading ? (
        <div className="py-8 text-center text-sm text-gray-500">Loading...</div>
      ) : (
        <div className="space-y-2.5 sm:space-y-3">
          {rows.length === 0 && (
            <div className="rounded-lg border border-gray-200 bg-white p-3.5 text-center text-xs text-gray-500 sm:p-4 sm:text-sm">
              ไม่พบข้อมูลเดิมพันในบิลนี้
            </div>
          )}

          {rows.map((row, index) => {
            const labels = INPUT_LABELS[row.betType];
            return (
              <div key={`row-${row.rowNumber}-${index}`} className="rounded-lg border border-gray-200 bg-white p-3.5 sm:p-4">
                <div className="mb-2.5 flex items-center justify-between sm:mb-3">
                  <div>
                    <h3 className="text-[clamp(1rem,1.45vw,1.25rem)] font-semibold text-slate-700">แถวที่ {index + 1}</h3>
                    {/* <p className="text-[11px] text-gray-400 sm:text-xs">rowNumber: {row.rowNumber}</p> */}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                  <div>
                    <label className="mb-1 block truncate whitespace-nowrap text-[clamp(0.8rem,1.05vw,0.95rem)] font-semibold text-slate-700">หมายเลข</label>
                    <input
                      value={row.input1}
                      disabled
                      readOnly
                      className="h-9 w-full rounded-lg border border-gray-300 bg-gray-50 px-2.5 text-base text-slate-600 disabled:cursor-not-allowed sm:h-[38px] sm:px-3 sm:text-sm lg:h-10 lg:text-base"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block truncate whitespace-nowrap text-[clamp(0.8rem,1.05vw,0.95rem)] font-semibold text-slate-700">{labels.input2}</label>
                    <input
                      value={row.input2}
                      disabled
                      readOnly
                      className="h-9 w-full rounded-lg border border-gray-300 bg-gray-50 px-2.5 text-base text-slate-600 disabled:cursor-not-allowed sm:h-[38px] sm:px-3 sm:text-sm lg:h-10 lg:text-base"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block truncate whitespace-nowrap text-[clamp(0.8rem,1.05vw,0.95rem)] font-semibold text-slate-700">{labels.input3}</label>
                    <input
                      value={row.input3}
                      disabled
                      readOnly
                      className="h-9 w-full rounded-lg border border-gray-300 bg-gray-50 px-2.5 text-base text-slate-600 disabled:cursor-not-allowed sm:h-[38px] sm:px-3 sm:text-sm lg:h-10 lg:text-base"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {bill && bill.ticketStatus !== 3 && (
            <>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => router.push("/bills")}
                  className="inline-flex items-center bg-brand-500 text-white rounded-lg border px-3 py-2 text-sm font-medium sm:px-4 sm:py-2.5"
                >
                  Back
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
