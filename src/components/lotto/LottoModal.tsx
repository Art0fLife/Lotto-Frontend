"use client";

import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { useToast } from "@/components/ui/ToastContext";
import DateTimeTextPicker from "@/components/ui/DateTimeTextPicker";

dayjs.extend(utc);
dayjs.extend(timezone);

const DEFAULT_STATUS = 2;
const TZ = "Asia/Bangkok";
const API_BASE = "/api/tickets";

const getNextTicketDates = () => {
    const today = dayjs().tz(TZ);
    const isAfter16th = today.date() > 16;
    const targetDate = isAfter16th ? today.add(1, "month").date(1) : today.date(16);

    return {
        startDate: targetDate.hour(0).minute(0).second(0).format("YYYY-MM-DDTHH:mm"),
        endDate: targetDate.hour(15).minute(0).second(0).format("YYYY-MM-DDTHH:mm"),
    };
};

const formatDateToDisplay = (date: string) =>
    date ? dayjs(date).tz(TZ).format("YYYY-MM-DDTHH:mm") : "";

type Ticket = {
    id: number;
    title: string;
    status: number;
    startDate?: string | null;
    endDate?: string | null;
    rewardNumber?: string | null;
    rewardNumberBottom?: string | null;
};

type Props = {
    open: boolean;
    mode: "add" | "edit";
    ticket?: Ticket | null;
    onClose: () => void;
    onSaved: (msg: string) => void;
};

export default function LottoModal({ open, mode, ticket, onClose, onSaved }: Props) {
    const [form, setForm] = useState({ title: "", status: 0, startDate: "", endDate: "", rewardNumber: "", rewardNumberBottom: "" });
    const [isSaving, setIsSaving] = useState(false);
    const [err, setErr] = useState("");
    const toast = useToast();

    useEffect(() => {
        if (!open) return;

        if (mode === "edit" && ticket) {
            setForm({
                title: ticket.title,
                status: ticket.status ?? DEFAULT_STATUS,
                startDate: formatDateToDisplay(ticket.startDate || ""),
                endDate: formatDateToDisplay(ticket.endDate || ""),
                rewardNumber: (ticket as any).rewardNumber ?? (ticket as any).reward_number ?? "",
                rewardNumberBottom: (ticket as any).rewardNumberBottom ?? (ticket as any).reward_number_bottom ?? "",
            });
        } else {
            const { startDate, endDate } = getNextTicketDates();
            setForm({ title: "", status: DEFAULT_STATUS, startDate, endDate, rewardNumber: "", rewardNumberBottom: "" });
        }
    }, [mode, ticket, open]);

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape" && open && !isSaving) onClose();
        };

        if (open) {
            document.addEventListener("keydown", handleEscape);
            return () => document.removeEventListener("keydown", handleEscape);
        }
    }, [open, isSaving, onClose]);

    const handleSave = async () => {
        setErr("");

        if (!form.title.trim()) return setErr("กรุณากรอกชื่อ");
        if (form.startDate && form.endDate && dayjs.tz(form.endDate, TZ).isBefore(dayjs.tz(form.startDate, TZ), "day")) {
            return setErr("วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มต้น");
        }

        const rn = form.rewardNumber?.trim();
        if (rn) {
            if (!/^\d{6}$/.test(rn)) return setErr("reward number ต้องเป็นตัวเลข 6 หลัก");
            if (Number(form.status) !== 3) return setErr("สถานะต้องเป็น Complete เมื่อกรอก reward number");
        }

        if (Number(form.status) === 3 && !rn) {
            return setErr("เมื่อสถานะเป็น Complete ต้องกรอก reward number");
        }

        setIsSaving(true);
        try {
            const payload = {
                title: form.title.trim(),
                status: Number(form.status),
                startDate: form.startDate || null,
                endDate: form.endDate || null,
                rewardNumber: form.rewardNumber?.trim() || null,
                rewardNumberBottom: form.rewardNumberBottom?.trim() || null,
            };

            if (mode === "add") {
                await api.post(API_BASE, payload);
                onSaved("เพิ่มตั๋วสำเร็จ");
                toast.show("success", "เพิ่มตั๋วสำเร็จ");
            } else if (ticket) {
                await api.put(`${API_BASE}/${ticket.id}`, payload);
                onSaved("แก้ไขตั๋วสำเร็จ");
                toast.show("success", "แก้ไขตั๋วสำเร็จ");
            }

            onClose();
        } catch (e: any) {
            setErr(e?.response?.data?.message || "บันทึกไม่สำเร็จ");
            toast.show("error", e?.response?.data?.message || "บันทึกไม่สำเร็จ");
        } finally {
            setIsSaving(false);
        }
    };

    if (!open) return null;

        const rnTop = form.rewardNumber?.trim();
    const rnBottom = form.rewardNumberBottom?.trim();

    const isRnTopInvalidFormat = rnTop ? !/^\d{6}$/.test(rnTop) : false;
    const isRnBottomInvalidFormat = rnBottom ? !/^\d{2}$/.test(rnBottom) : false;

    let topError = "";
    if (rnTop && isRnTopInvalidFormat) topError = "reward number ต้องเป็นตัวเลข 6 หลัก";
    else if (rnTop && Number(form.status) !== 3) topError = "เมื่อกรอก reward number ต้องตั้งสถานะเป็น Complete เพื่อบันทึก";
    else if (Number(form.status) === 3 && !rnTop) topError = "เมื่อสถานะเป็น Complete ต้องกรอก reward number";

    let bottomError = "";
    if (rnBottom && isRnBottomInvalidFormat) bottomError = "reward number (ล่าง) ต้องเป็นตัวเลข 2 หลัก";
    else if (rnBottom && Number(form.status) !== 3) bottomError = "เมื่อกรอก reward number (ล่าง) ต้องตั้งสถานะเป็น Complete เพื่อบันทึก";
    else if (Number(form.status) === 3 && !rnBottom) bottomError = "เมื่อสถานะเป็น Complete ต้องกรอก reward number (ล่าง)";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={(e) => e.target === e.currentTarget && !isSaving && onClose()}>
            <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                    <h2 className="text-lg font-semibold text-gray-900">{mode === "add" ? "Add Ticket" : "Edit Ticket"}</h2>
                    <button type="button" onClick={() => !isSaving && onClose()} className="rounded p-1 text-gray-500 hover:bg-gray-100">✕</button>
                </div>

                <form
                    autoComplete="off"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (!isSaving) {
                            void handleSave();
                        }
                    }}
                >
                    <div className="space-y-4 px-6 py-5">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">Title</label>
                            <input
                                name="ticketTitle"
                                autoComplete="off"
                                value={form.title}
                                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                                className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20"
                            />
                        </div>



                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">Start Date</label>
                            <DateTimeTextPicker
                                value={form.startDate}
                                onChange={(value) => setForm((p) => ({ ...p, startDate: value }))}
                                ariaLabel="Open start date picker"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">End Date</label>
                            <DateTimeTextPicker
                                value={form.endDate}
                                onChange={(value) => setForm((p) => ({ ...p, endDate: value }))}
                                ariaLabel="Open end date picker"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">Status</label>
                            <select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: Number(e.target.value) }))} className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20">
                                <option value={0}>Inactive</option>
                                <option value={1}>Active</option>
                                <option value={2}>Draft</option>
                                <option value={3}>Complete</option>
                            </select>
                        </div>

                        {err && <p className="text-sm text-red-600">{err}</p>}

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">รางวัลที่ 1</label>
                            <input
                                name="rewardNumber"
                                autoComplete="off"
                                value={form.rewardNumber}
                                onChange={(e) => setForm((p) => ({ ...p, rewardNumber: e.target.value }))}
                                className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20"
                            />
                            {topError ? (
                                <p className="mt-1 text-xs text-red-600">{topError}</p>
                            ) : null}
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">รางวัล 2 ตัวล่าง</label>
                            <input
                                name="rewardNumberBottom"
                                autoComplete="off"
                                value={form.rewardNumberBottom}
                                onChange={(e) => setForm((p) => ({ ...p, rewardNumberBottom: e.target.value }))}
                                className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20"
                            />
                            {bottomError ? (
                                <p className="mt-1 text-xs text-red-600">{bottomError}</p>
                            ) : null}
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
                        <button type="button" onClick={() => !isSaving && onClose()} disabled={isSaving} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Cancel</button>
                        <button
                            type="submit"
                            disabled={
                                isSaving || Boolean(topError) || Boolean(bottomError)
                            }
                            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
                        >
                            {isSaving ? "Saving..." : "Save"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
