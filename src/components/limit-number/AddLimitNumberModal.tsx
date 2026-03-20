"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useToast } from "@/components/ui/ToastContext";
import TicketSearchSelect from "@/components/search/TicketSearchSelect";
import BetCodeSearchInput from "@/components/search/BetCodeSearchInput";
import { numericCompare } from "@/lib/numericCompare";

type AddLimitNumberModalProps = {
    open: boolean;
    onClose: () => void;
    onAdd?: (data: { lottoTicketId: string; code: string | string[] }) => Promise<void> | void;
    lastActiveTicket?: { id: number; title: string, status: number, limitNumbers: string[] }; // Make title optional
};

export default function AddLimitNumberModal({ open, onClose, onAdd, lastActiveTicket = { id: 0, title: "", status: 0, limitNumbers: [] } }: AddLimitNumberModalProps) {
    const toast = useToast();
    const [ticketId, setTicketId] = useState<string>("");
    const [code, setCode] = useState<string>("");
    const [codes, setCodes] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [deleteNumbers, setDeleteNumbers] = useState<string[]>([]);

    useEffect(() => {
        if (!open) {
            setTicketId("");
            setCode("");
            setCodes([]);
            setDeleteNumbers([]);
        }else{
            setTicketId(String(lastActiveTicket?.id || ""));
            const initial = (lastActiveTicket?.limitNumbers || []).slice();
            initial.sort(numericCompare);
            setCodes(initial);
        }
    }, [open]);


    const handleClose = () => {
        onClose();
    };

    // removed automatic sort effect; we sort when initializing and when adding/removing

    const addCurrentCode = () => {
        const cleaned = code.trim();
        if (!cleaned) return;
        const variants = generateVariants(cleaned);
        if (variants.length === 0) return; // duplicates detected or nothing to add

        setCodes((prev) => {
            const next = [...prev];
            for (const v of variants) {
                if (!next.includes(v)) next.push(v);
            }
            next.sort(numericCompare);
            return next;
        });
        setCode("");
    };

    const removeCode = (c: string) => {
        setCodes((s) => s.filter((x) => x !== c));
        // if the code exists in the original list, mark it for deletion
        if (lastActiveTicket.limitNumbers.includes(c)) {
            setDeleteNumbers((s) => [...s, c]);
        }
    };

    const generateVariants = (c: string): string[] => {
        // generate all unique permutations of the characters in c
        // e.g. "123" -> ["123","132","213","231","312","321"]
        const chars = c.split("");
        const results = new Set<string>();

        const permute = (arr: string[], l: number) => {
            if (l === arr.length - 1) {
                results.add(arr.join(""));
                return;
            }
            for (let i = l; i < arr.length; i++) {
                [arr[l], arr[i]] = [arr[i], arr[l]];
                permute(arr, l + 1);
                [arr[l], arr[i]] = [arr[i], arr[l]];
            }
        };

        permute(chars, 0);
        const unique = Array.from(results).map((r) => r.trim()).filter(Boolean);

        const duplicates = unique.filter((r) => codes.includes(r));
        if (duplicates.length > 0) {
            toast.show('error', `เลขนี้ถูกเพิ่มแล้ว: ${duplicates.join(', ')}`);
            return [];
        }
        return unique;
    };

    const handleSubmit = async () => {
        if (!ticketId) {
            toast.show('error', 'กรุณาเลือกงวด');
            return;
        }

        const codesToSend = codes.length > 0 ? codes : code.trim() ? generateVariants(code.trim()) : [];
        if (codesToSend.length === 0) {
            toast.show('error', 'กรุณากรอกรหัสอย่างน้อยหนึ่งรายการ');
            return;
        }

        const uniqueCodes = Array.from(new Set(codesToSend.map((c) => c.trim()))).filter(Boolean);

        setIsSubmitting(true);
        try {
            const payload: any = { add: uniqueCodes.map((c) => ({ lottoTicketId: ticketId, code: c })) };
            if (deleteNumbers.length > 0) payload.delete = deleteNumbers.map((c) => ({ lottoTicketId: ticketId, code: c }));

            if (onAdd) {
                await onAdd(payload);
            } else {
                await api.post('/api/limit-numbers', payload);
            }
            toast.show('success', 'Added successfully');
            setCodes([]);
            setCode("");
            setDeleteNumbers([]);
            onClose();
        } catch (error) {
            console.error('Failed to add limit number:', error);
            toast.show('error', 'Failed to add');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!open) return null;

    return (
        <div
            className="fixed left-0 right-0 bottom-0 z-[100000] flex items-start justify-center bg-black/40 px-4 py-6"
            style={{ top: 80 }}
        >
            <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl overflow-hidden max-h-[86vh]">
                <div className="max-h-[78vh] overflow-y-auto">
                    <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">{lastActiveTicket?.title || 'Add Limit Number'}</h2>
                        </div>
                        <button
                            type="button"
                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
                            onClick={handleClose}
                        >
                            ปิด
                        </button>
                    </div>

                    <div className="p-6 space-y-4">
                        {/* <TicketSearchSelect value={ticketId} onChange={setTicketId} /> */}

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                            <div className="md:col-span-2">
                                <BetCodeSearchInput
                                    value={code}
                                    onChange={setCode}
                                    onEnter={addCurrentCode}
                                    placeholder="กรอกรหัสแล้วกด Enter หรือ Add"
                                />
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
                                    onClick={addCurrentCode}
                                    disabled={!code.trim()}
                                >
                                    Add
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {codes.map((c, idx) => (
                                <div key={`${c}-${idx}`} className="flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-sm">
                                    <span>{c}</span>
                                    <button type="button" onClick={() => removeCode(c)} className="text-gray-500 hover:text-gray-800">×</button>
                                </div>
                            ))}
                        </div>

                        {/* delete numbers */}
                        <div className="flex flex-wrap gap-2">
                            {deleteNumbers.map((c, idx) => (
                                <div key={`delete-${c}-${idx}`} className="flex items-center gap-2 rounded-full bg-red-100 px-3 py-1 text-sm">
                                    <span>{c}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
                                onClick={handleClose}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="inline-flex items-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Adding...' : `Save`}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
