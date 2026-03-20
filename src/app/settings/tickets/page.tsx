"use client";

import { useEffect, useMemo, useState } from "react";
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable,
} from "@tanstack/react-table";
import api from "@/lib/api";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import LottoModal from "@/components/lotto/LottoModal";
import ActionIconButtons from "@/components/ui/ActionIconButtons";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import { useToast } from "@/components/ui/ToastContext";
import Pagination from "@/components/ui/Pagination";

dayjs.extend(utc);
dayjs.extend(timezone);

type Ticket = {
    id: number;
    title: string;
    status: number;
    startDate?: string | null;
    endDate?: string | null;
    createdAt: string;
    rewardNumber?: string | null;
    rewardNumberBottom?: string | null;
};

type PaginationInfo = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
};

const getStatusBadge = (status: number) => {
    if (status === 1) {
        return (
            <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                Active
            </span>
        );
    }

    if (status === 0) {
        return (
            <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                Inactive
            </span>
        );
    }
    if (status === 3) {
        return (
            <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                Complete
            </span>
        );
    }

    return (
        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
            Draft
        </span>
    );
};

export default function ManageTicketsPage() {
    const [data, setData] = useState<Ticket[]>([]);
    const [pagination, setPagination] = useState<PaginationInfo>({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [sorting, setSorting] = useState<SortingState>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<"add" | "edit">("add");
    const [editing, setEditing] = useState<Ticket | null>(null);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [deletingTicketId, setDeletingTicketId] = useState<number | null>(null);
    const [deletingTicketTitle, setDeletingTicketTitle] = useState<string>("");
    const [isDeleting, setIsDeleting] = useState(false);
    const [isHasActiveTicket, setIsHasActiveTicket] = useState(false);
    const toast = useToast();

    const fetchTickets = async (page: number, limit: number, searchTerm?: string) => {
        setIsLoading(true);
        try {
            const body: any = { page, limit };
            if (searchTerm) body.search = searchTerm;

            if (sorting.length > 0) {
                body.orderBy = sorting[0].id;
                body.order = sorting[0].desc ? "desc" : "asc";
            } else {
                body.orderBy = "createdAt";
                body.order = "desc";
            }

            const res = await api.post("/api/tickets/data-list", body);
            setData(res.data.data);
            setPagination(res.data.pagination);
        } catch (e) {
            console.error(e);
            toast.show("error", "โหลดรายการตั๋วไม่สำเร็จ");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets(pagination.page, pagination.limit, search);
    }, [pagination.page, pagination.limit, sorting]);

    const handleSearch = () => {
        fetchTickets(1, pagination.limit, search);
    };

    const openAdd = () => {
        setModalMode("add");
        setEditing(null);
        setIsModalOpen(true);
    };

    const openEdit = (t: Ticket) => {
        setModalMode("edit");
        setEditing(t);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number | string) => {
        const idNum = Number(id);
        console.log("Attempting to delete ticket id:", idNum, "data length:", data.length);
        const ticket = data.find((t) => Number(t.id) === idNum);
        console.log("Deleting ticket:", ticket);
        setDeletingTicketId(idNum);
        setDeletingTicketTitle(ticket?.title || "");
        setDeleteConfirmOpen(true);
    };

    const confirmDelete = async () => {
        if (!deletingTicketId) return;

        setIsDeleting(true);
        try {
            await api.delete(`/api/tickets/${deletingTicketId}`);
            toast.show("success", "ลบตั๋วสำเร็จ");
            setDeleteConfirmOpen(false);
            setDeletingTicketId(null);
            fetchTickets(pagination.page, pagination.limit, search);
        } catch {
            toast.show("error", "ลบตั๋วไม่สำเร็จ");
        } finally {
            setIsDeleting(false);
        }
    };

    const columns = useMemo<ColumnDef<Ticket>[]>(
        () => [
            {
                id: "no",
                header: "No.",
                enableSorting: false,
                cell: ({ row }: any) => (pagination.page - 1) * pagination.limit + row.index + 1,
            },
            {
                accessorKey: "title",
                header: "Title",
                cell: (info: any) => <div className="font-medium text-gray-900">{info.getValue() as string}</div>,
            },
            {
                accessorKey: "rewardNumber",
                header: "Reward Number",
                cell: ({ row }: any) => (
                    <div className="text-sm text-gray-700">{`${row?.original?.rewardNumber || ""} , ${row?.original?.rewardNumberBottom || ""}`}</div>
                ),
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: (info: any) => getStatusBadge(info.getValue() as number),
            },
            {
                accessorKey: "startDate",
                header: "Start Date",
                cell: (info: any) => (
                    <div className="text-sm text-gray-600">
                        {info.getValue() ? dayjs(info.getValue() as string).tz("Asia/Bangkok").format("MMM DD YYYY HH:mm:ss") : "-"}
                    </div>
                ),
            },
            {
                accessorKey: "endDate",
                header: "End Date",
                cell: (info: any) => (
                    <div className="text-sm text-gray-600">
                        {info.getValue() ? dayjs(info.getValue() as string).tz("Asia/Bangkok").format("MMM DD YYYY HH:mm:ss") : "-"}
                    </div>
                ),
            },
            {
                accessorKey: "updatedAt",
                header: "Updated At",
                cell: (info: any) => (
                    <div className="text-sm text-gray-500">{dayjs(info.getValue() as string).tz("Asia/Bangkok").format("MMM D, YYYY HH:mm:ss")}</div>
                ),
            },
            {
                id: "actions",
                header: "Actions",
                enableSorting: false,
                cell: ({ row }: any) => (
                    <ActionIconButtons
                        onEdit={() => openEdit(row.original)}
                        onDelete={() => handleDelete(row.original.id)}
                    />
                ),
            },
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

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">Manage Tickets</h1>
                    <p className="mt-1 text-sm text-gray-500">View and manage all lotto tickets in the system</p>
                </div>
                <button
                    type="button"
                    onClick={openAdd}
                    className="inline-flex items-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
                >
                    Add Ticket
                </button>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex gap-3">
                    <input
                        type="text"
                        name="ticketSearch"
                        autoComplete="off"
                        placeholder="Search by ticket title..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        className="h-10 flex-1 rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 outline-none transition focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10"
                    />
                    <button
                        type="button"
                        onClick={handleSearch}
                        className="rounded-lg bg-brand-500 px-6 text-sm font-medium text-white hover:bg-brand-600"
                    >
                        Search
                    </button>
                </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            {table.getHeaderGroups().map((headerGroup: any) => (
                                <tr key={headerGroup.id}>
                                    {headerGroup.headers.map((header: any) => (
                                        <th
                                            key={header.id}
                                            className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                                        >
                                            {header.isPlaceholder ? null : (
                                                <div className="flex items-center gap-2">
                                                    {header.column.getCanSort() ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => header.column.toggleSorting(header.column.getIsSorted() === "asc")}
                                                            className="flex items-center gap-2"
                                                        >
                                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                                            <span className="text-gray-400">
                                                                {header.column.getIsSorted()
                                                                    ? header.column.getIsSorted() === "asc"
                                                                        ? "↑"
                                                                        : "↓"
                                                                    : "↕"}
                                                            </span>
                                                        </button>
                                                    ) : (
                                                        flexRender(header.column.columnDef.header, header.getContext())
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
                                    <td colSpan={columns.length} className="px-6 py-12 text-center text-sm text-gray-500">
                                        <div className="flex items-center justify-center">
                                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
                                            <span className="ml-2">Loading...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : data.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length} className="px-6 py-12 text-center text-sm text-gray-500">
                                        No tickets found
                                    </td>
                                </tr>
                            ) : (
                                table.getRowModel().rows.map((row: any) => (
                                    <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                                        {row.getVisibleCells().map((cell: any) => (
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

            <LottoModal
                open={isModalOpen}
                mode={modalMode}
                ticket={editing}
                onClose={() => setIsModalOpen(false)}
                onSaved={() => fetchTickets(pagination.page, pagination.limit, search)}
            />

            <ConfirmDeleteModal
                open={deleteConfirmOpen}
                title="Delete Ticket"
                itemName={deletingTicketTitle}
                message={`Are you sure you want to delete ticket "${deletingTicketTitle}"? This action cannot be undone.`}
                isLoading={isDeleting}
                onConfirm={confirmDelete}
                onCancel={() => {
                    setDeleteConfirmOpen(false);
                    setDeletingTicketId(null);
                }}
            />
        </div>
    );
}
