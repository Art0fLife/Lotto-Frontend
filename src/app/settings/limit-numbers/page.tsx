"use client";

import { use, useEffect, useMemo, useState } from "react";
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable,
} from "@tanstack/react-table";
import api, { getStoredUserData } from "@/lib/api";
import Pagination from "@/components/ui/Pagination";
import ActionIconButtons from "@/components/ui/ActionIconButtons";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import TicketSearchSelect from "@/components/search/TicketSearchSelect";
import BetCodeSearchInput from "@/components/search/BetCodeSearchInput";
import AddLimitNumberModal from "@/components/limit-number/AddLimitNumberModal";


type LimitNumber = {
    id: number;
    lottoTicketId: number;
    code: string;
    createdAt: string;
    ticketStatus?: number | null;
    ticketTitle?: string | null;
};

type PaginationInfo = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
};

export default function LimitNumbersPage() {
    const [data, setData] = useState<LimitNumber[]>([]);
    const [pagination, setPagination] = useState<PaginationInfo>({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [ticketId, setTicketId] = useState<string>("");
    const [codeQuery, setCodeQuery] = useState<string>("");
    const [sorting, setSorting] = useState<SortingState>([]);
    const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [deletingName, setDeletingName] = useState<string>("");
    const [isDeleting, setIsDeleting] = useState(false);
    const [lastActiveTicket, setLastActiveTicket] = useState({
        id: 0,
        title: "",
        status: 0,
        limitNumbers: [],
     });
    const [isSuperadmin, setIsSuperadmin] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const fetchList = async (
        page = 1,
        limit = 20,
        searchQuery = "",
        lottoTicketId?: string,
        code?: string
    ) => {
        setIsLoading(true);
        try {
            const body: any = { page, limit };
            if (searchQuery) body.search = searchQuery;
            if (lottoTicketId) body.lotto_ticket_id = lottoTicketId;
            if (code) body.code = code;

            if (sorting && sorting.length > 0) {
                body.orderBy = sorting[0].id;
                body.order = sorting[0].desc ? "desc" : "asc";
            } else {
                body.orderBy = "id";
                body.order = "desc";
            }

            const res = await api.post("/api/limit-numbers/data-list", body);
            setData(res.data.data);
            setPagination(res.data.pagination);
        } catch (err) {
            console.error(err);
            setData([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const storedUser = getStoredUserData();
        if (storedUser) {
            try {
                const user = JSON.parse(storedUser);
                setIsSuperadmin(user?.roleId === 1);
            } catch {
                // ignore
            }
            // fetch last active ticket from server
            api.get("/api/tickets/only-allow").then((res) => {
                setLastActiveTicket(res.data);
            });
        }
    }, []);

    useEffect(() => {
        fetchList(1, pagination.limit, "", ticketId || undefined, codeQuery || undefined);
        setPagination((prev) => ({ ...prev, page: 1 }));
    }, [ticketId]);

    useEffect(() => {
        fetchList(pagination.page, pagination.limit, "", ticketId || undefined, codeQuery || undefined);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pagination.page, pagination.limit, sorting]);

    const handleSearch = (e?: React.FormEvent) => {
        e?.preventDefault();
        fetchList(1, pagination.limit, "", ticketId || undefined, codeQuery || undefined);
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    const columns = useMemo<ColumnDef<LimitNumber>[]>(
        () => [
            {
                id: "no",
                header: "No.",
                enableSorting: false,
                cell: ({ row }: any) => (pagination.page - 1) * pagination.limit + row.index + 1,
            },
            {
                accessorKey: "ticketTitle",
                header: "Ticket",
                cell: (info) => info.getValue() || `#${info.row.original.lottoTicketId}`,
            },
            {
                accessorKey: "code",
                header: "Code",
            },
            {
                accessorKey: "createdAt",
                header: "Created At",
                cell: (info) => new Date(info.getValue() as string).toLocaleString(),
            },
            // {
            //     id: "actions",
            //     header: "Actions",
            //     enableSorting: false,
            //     cell: ({ row }: any) => (
            //         <ActionIconButtons onDelete={() => handleDelete(row.original.id)} />
            //     ),
            // },
        ],
        [pagination.page, pagination.limit]
    );

    const table = useReactTable({
        data,
        columns,
        state: { sorting },
        onSortingChange: setSorting,
        manualPagination: true,
        manualSorting: true,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        pageCount: pagination.totalPages,
    });

    const handlePageChange = (newPage: number) => {
        setPagination((prev) => ({ ...prev, page: newPage }));
    };

    const handleLimitChange = (newLimit: number) => {
        setPagination((prev) => ({ ...prev, page: 1, limit: newLimit }));
    };

    const showToast = (type: "success" | "error", message: string) => {
        setToast({ type, message });
        setTimeout(() => setToast(null), 4000);
    };

    const handleDelete = (id: number) => {
        const item = data.find((d) => d.id === id);
        setDeletingId(id);
        setDeletingName(item?.code || `#${item?.lottoTicketId}`);
        setDeleteConfirmOpen(true);
    };

    const confirmDelete = async () => {
        if (!deletingId) return;
        setIsDeleting(true);
        try {
            await api.delete(`/api/limit-numbers/${deletingId}`);
            showToast("success", "ลบรายการสำเร็จ");
            setDeleteConfirmOpen(false);
            setDeletingId(null);
            fetchList(pagination.page, pagination.limit, "", ticketId || undefined, codeQuery || undefined);
        } catch (error) {
            console.error("Failed to delete:", error);
            showToast("error", "ลบไม่สำเร็จ");
        } finally {
            setIsDeleting(false);
        }
    };

    const handleAdd = async (payload: any) => {
        try {
            // payload expected: { add: [{lottoTicketId, code}], delete?: [{lottoTicketId, code}] }
            await api.post("/api/limit-numbers", payload);
            showToast("success", "Saved successfully");
            // refresh last active ticket (including its limitNumbers)
            try {
                const ticketRes = await api.get("/api/tickets/only-allow");
                if (ticketRes && ticketRes.data) {
                    setLastActiveTicket(ticketRes.data);
                }
            } catch (e) {
                console.error("Failed to refresh lastActiveTicket:", e);
            }

            fetchList(pagination.page, pagination.limit);
        } catch (error) {
            console.error("Failed to save limit numbers:", error);
            showToast("error", "Failed to save");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">Limit Numbers</h1>
                    <p className="mt-1 text-sm text-gray-500">Manage limited numbers per ticket</p>
                </div>
            </div>

            <div className="flex items-center justify-end">
                <button
                    type="button"
                    disabled={!lastActiveTicket || !isSuperadmin}
                    onClick={() => setIsAddModalOpen(true)}
                    className="inline-flex items-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Add Limit Number
                </button>
            </div>

            <form onSubmit={handleSearch} className="mb-4">
                <div className="rounded-xl border border-gray-200 bg-white p-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <TicketSearchSelect value={ticketId} label="งวด" placeholder="--- All ---" onChange={setTicketId} autoSelectFirst={true} />
                        </div>

                        <div>
                            <BetCodeSearchInput
                                label="เลขอั้น"
                                placeholder="เลขที่อั้น"
                                value={codeQuery}
                                onChange={setCodeQuery}
                                onEnter={() => handleSearch()}
                            />
                        </div>
                    </div>

                    <div className="mt-4 flex items-center gap-3">
                        <button
                            type="submit"
                            className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
                        >
                            Search
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setTicketId("");
                                setCodeQuery("");
                                fetchList(1, pagination.limit);
                                setPagination((prev) => ({ ...prev, page: 1 }));
                            }}
                            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm"
                        >
                            Clear
                        </button>
                    </div>
                </div>
            </form>

            <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => (
                                        <th
                                            key={header.id}
                                            className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                                        >
                                            {header.isPlaceholder ? null : (
                                                <div className="flex items-center gap-2">
                                                    {header.column.getCanSort() ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                header.column.toggleSorting(
                                                                    header.column.getIsSorted() === "asc"
                                                                )
                                                            }
                                                            className="flex items-center gap-2"
                                                        >
                                                            {flexRender(
                                                                header.column.columnDef.header,
                                                                header.getContext()
                                                            )}
                                                            <span className="text-gray-400">
                                                                {header.column.getIsSorted()
                                                                    ? header.column.getIsSorted() === "asc"
                                                                        ? "↑"
                                                                        : "↓"
                                                                    : "↕"}
                                                            </span>
                                                        </button>
                                                    ) : (
                                                        flexRender(
                                                            header.column.columnDef.header,
                                                            header.getContext()
                                                        )
                                                    )}
                                                </div>
                                            )}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                            {isLoading ? (
                                <tr>
                                    <td
                                        colSpan={columns.length}
                                        className="px-6 py-12 text-center text-sm text-gray-500"
                                    >
                                        <div className="flex items-center justify-center">
                                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent"></div>
                                            <span className="ml-2">Loading...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : table.getRowModel().rows.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={columns.length}
                                        className="px-6 py-12 text-center text-sm text-gray-500"
                                    >
                                        ไม่พบข้อมูล
                                    </td>
                                </tr>
                            ) : (
                                table.getRowModel().rows.map((row) => (
                                    <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                                        {row.getVisibleCells().map((cell) => (
                                            <td key={cell.id} className="px-6 py-4 text-sm">
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {pagination.totalPages > 0 && (
                    <Pagination
                        page={pagination.page}
                        limit={pagination.limit}
                        total={pagination.total}
                        totalPages={pagination.totalPages}
                        onPageChange={handlePageChange}
                        onLimitChange={handleLimitChange}
                        showLimitSelector
                        limitLabel="Rows"
                    />
                )}
            </div>

            {toast && (
                <div className="fixed bottom-4 right-4 z-50 animate-slide-up">
                    <div
                        className={`flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg ${toast.type === "success"
                            ? "bg-green-500 text-white"
                            : "bg-red-500 text-white"
                            }`}
                    >
                        {toast.type === "success" ? (
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        ) : (
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        )}
                        <span className="font-medium">{toast.message}</span>
                        <button
                            onClick={() => setToast(null)}
                            className="ml-2 rounded p-1 hover:bg-white/20 transition-colors"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}

            <ConfirmDeleteModal
                open={deleteConfirmOpen}
                title="Delete Item"
                itemName={deletingName}
                message={`Are you sure you want to delete "${deletingName}"? This action cannot be undone.`}
                isLoading={isDeleting}
                onConfirm={confirmDelete}
                onCancel={() => {
                    setDeleteConfirmOpen(false);
                    setDeletingId(null);
                }}
            />

            <AddLimitNumberModal
                open={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAdd={handleAdd}
                lastActiveTicket={lastActiveTicket}
            />
        </div>
    );
}
