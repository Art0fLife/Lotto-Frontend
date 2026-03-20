"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/api";
import { useToast } from "@/components/ui/ToastContext";

export default function BetFormPage() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const id = params?.get("id");
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dataForm, setDataForm] = useState<Record<string, any> | null>(null);
  const [form, setForm] = useState({
    adminId: "",
    billId: "",
    rowNumber: "",
    lottoCategoryId: "",
    code: "",
    amount: "",
  });

  useEffect(() => {
    if (!isEdit) return;
    const fetchItem = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/api/bets/${id}`);
        const data = res.data;
        console.log("Fetched bet data:", data);
        setDataForm(data);
        setForm({
          adminId: String(data.adminId ?? ""),
          billId: String(data.billId ?? ""),
          rowNumber: String(data.rowNumber ?? ""),
          lottoCategoryId: String(data.lottoCategoryId ?? ""),
          code: String(data.code ?? ""),
          amount: String(data.amount ?? ""),
        });
      } catch (e) {
        console.error(e);
        toast.show("error", "โหลดข้อมูลไม่สำเร็จ");
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id, isEdit, toast]);

  useEffect(() => {
    if (!dataForm) return;
    console.log("Fetched bet dataForm:", dataForm);
  }, [dataForm]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "code") {
      setForm((s) => ({ ...s, [name]: value.replace(/\D/g, "").slice(0, 3) }));
      return;
    }
    setForm((s) => ({ ...s, [name]: value }));
  };

  const handleIsWinnerChange = (isWinner: boolean) => {
    setForm((s) => ({ ...s, isWinner }));
  };

  const validate = () => {
    if (!form.adminId) return "adminId is required";
    if (!form.billId) return "billId is required";
    if (!form.rowNumber) return "rowNumber is required";
    if (!form.lottoCategoryId) return "lottoCategoryId is required";
    if (!form.code) return "code is required";
    if (!form.amount) return "amount is required";
    if (isNaN(Number(form.rowNumber))) return "rowNumber must be a number";
    if (!Number.isInteger(Number(form.rowNumber))) return "rowNumber must be an integer";
    if (!/^\d{1,3}$/.test(form.code)) return "code must be 1-3 digits only";
    if (isNaN(Number(form.amount))) return "amount must be a number";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      toast.show("error", err);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        adminId: Number(form.adminId),
        billId: form.billId,
        rowNumber: Number(form.rowNumber),
        lottoCategoryId: Number(form.lottoCategoryId),
        code: form.code,
        amount: Number(form.amount),

      } as any;

      if (isEdit) {
        await api.put(`/api/bets/${id}`, payload);
        toast.show("success", "แก้ไข Bet เรียบร้อย");
      } else {
        await api.post(`/api/bets`, payload);
        toast.show("success", "สร้าง Bet ใหม่เรียบร้อย");
      }

      router.push("/bets");
    } catch (e) {
      console.error(e);
      toast.show("error", "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 bg-white rounded-xl shadow-sm">
      <h1 className="text-2xl font-semibold mb-2">{isEdit ? "Edit Bet" : "Add Bet"}</h1>
      <p className="text-sm text-gray-500 mb-4">{isEdit ? `Editing #${id}` : "Create a new bet"}</p>

      {loading ? (
        <div className="py-10 text-center text-gray-500">Loading...</div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* <div>
            <label className="block text-sm font-medium text-gray-700">Admin ID</label>
            <input
              name="adminId"
              value={form.adminId}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2"
              inputMode="numeric"
            />
          </div> */}

          <div>
            <label className="block text-sm font-medium text-gray-700">Bill ID</label>
            <input
              name="billId"
              value={form.billId}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 disabled:bg-gray-100 disabled:text-gray-500"
              inputMode="numeric"
              disabled
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Row ID</label>
            <input
              name="rowNumber"
              value={form.rowNumber}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 disabled:bg-gray-100 disabled:text-gray-500"
              inputMode="numeric"
              disabled
            />


          </div>



          <div>
            <label className="block text-sm font-medium text-gray-700">Category Type</label>
            <input
              name="lottoCategoryId"
              value={dataForm?.categoryName || ''}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 disabled:bg-gray-100 disabled:text-gray-500"
              inputMode="numeric"
              disabled
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Code</label>
            <input
              name="code"
              value={form.code}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 disabled:bg-gray-100 disabled:text-gray-500"
              inputMode="numeric"
              maxLength={3}
              disabled
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Amount</label>
            <input
              name="amount"
              value={form.amount}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 "
              inputMode="numeric"
              onKeyDown={(e) => {
                const allowed = ["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight", "Home", "End"];
                if (
                  !allowed.includes(e.key) &&
                  !(e.key >= "0" && e.key <= "9")
                ) {
                  e.preventDefault();
                }
              }}
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
            >
              {saving ? "Saving..." : isEdit ? "Save" : "Create"}
            </button>

            <button
              type="button"
              onClick={() => router.push("/bets")}
              className="inline-flex items-center rounded-lg border px-4 py-2.5 text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
