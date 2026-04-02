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
import api, { getStoredUserData } from "@/lib/api";
import { formatAmount } from "@/lib/format";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import ActionIconButtons from "@/components/ui/ActionIconButtons";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import { useToast } from "@/components/ui/ToastContext";
import BillSearchForm, { BillSearchFilters } from "@/components/bill/BillSearchForm";
import Pagination from "@/components/ui/Pagination";

dayjs.extend(utc);
dayjs.extend(timezone);


type Bill = {
    id: string;
    adminId: number;
    adminName: string | null;
    ticketId: number;
    ticketTitle?: string | null;
    ticketStartDate?: string | null;
    ticketEndDate?: string | null;
    ticketStatus?: number | null;
    totalAmount: string;
    totalWinner?: string | null;
    createdAt: string;
    updatedAt?: string;
};

type PaginationInfo = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
};

const EMPTY_FILTERS: BillSearchFilters = {
    ticketId: "",
    adminIdFilter: "",
    billId: "",
    isWinner: false,
};

export default function ManageBillsPage() {
    const [data, setData] = useState<Bill[]>([]);
    const [pagination, setPagination] = useState<PaginationInfo>({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [filters, setFilters] = useState<BillSearchFilters>(EMPTY_FILTERS);
    const [sorting, setSorting] = useState<SortingState>([]);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [deletingLabel, setDeletingLabel] = useState<string>("");
    const [isDeleting, setIsDeleting] = useState(false);
    const [isSuperadmin, setIsSuperadmin] = useState(false);
    const toast = useToast();

    useEffect(() => {
        const storedUser = getStoredUserData();
        if (storedUser) {
            try {
                const user = JSON.parse(storedUser);
                setIsSuperadmin(user?.roleId === 1);
            } catch {
                // ignore
            }
        }
    }, []);

    const fetchBills = async (page: number, limit: number, activeFilters: BillSearchFilters) => {
        setIsLoading(true);
        try {
            const body: any = { page, limit };

            if (sorting.length > 0) {
                body.orderBy = sorting.map(s => s.id);
                body.order = sorting.map(s => s.desc ? "desc" : "asc");
            } else {
                body.orderBy = ["ticketId", "billId"];
                body.order = ["desc", "desc"];
            }

            if (activeFilters.ticketId) body.ticketId = Number(activeFilters.ticketId);
            if (activeFilters.adminIdFilter) body.adminIdFilter = Number(activeFilters.adminIdFilter);
            if (activeFilters.billId) body.billId = Number(activeFilters.billId);
            if (activeFilters.isWinner) body.isWinner = activeFilters.isWinner;

            const response = await api.post("/api/bills/data-list", body);
            setData(response.data.data);
            setPagination(response.data.pagination);
        } catch (error) {
            console.error(error);
            toast.show("error", "โหลดรายการ bills ไม่สำเร็จ");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchBills(pagination.page, pagination.limit, filters);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pagination.page, pagination.limit, sorting]);

    const handleSearch = (newFilters: BillSearchFilters) => {
        setFilters(newFilters);
        fetchBills(1, pagination.limit, newFilters);
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    const handleDelete = (id: string | number) => {
        const idStr = String(id);
        setDeletingId(idStr);
        setDeletingLabel(idStr);
        setDeleteConfirmOpen(true);
    };

    const confirmDelete = async () => {
        if (!deletingId) return;
        setIsDeleting(true);
        try {
            await api.post("/api/bills/delete", {
                id: deletingId,
            });
            toast.show("success", "ลบ Bill สำเร็จ");
            setDeleteConfirmOpen(false);
            setDeletingId(null);
            fetchBills(pagination.page, pagination.limit, filters);
        } catch (error) {
            console.error(error);
            toast.show("error", "ลบ Bill ไม่สำเร็จ");
        } finally {
            setIsDeleting(false);
        }
    };

    const hasResultTicket = useMemo(() => data.some((b) => b.ticketStatus === 3), [data]);

    const columns = useMemo<ColumnDef<Bill>[]>(
        () => [
            {
                id: "no",
                header: "No.",
                enableSorting: false,
                cell: ({ row }: any) => (pagination.page - 1) * pagination.limit + row.index + 1,
            },
            ...(isSuperadmin
                ? [
                        {
                            accessorKey: "adminName",
                            header: "แทงโดย",
                            cell: (info: any) => (
                                <div className="font-medium text-gray-900">{info.getValue() as string}</div>
                            ),
                        } as ColumnDef<Bill>,
                    ]
                : []),
            {
                accessorKey: "id",
                header: "บิล",
            },
            {
                accessorKey: "ticketTitle",
                header: "งวด",
                cell: (info: any) => (
                    <div className="font-medium text-gray-900">{(info.getValue() as string) || "-"}</div>
                ),
            },
            {
                accessorKey: "totalAmount",
                header: "จำนวนเงินรวม",
                cell: (info: any) => (
                    <div className="text-sm text-gray-700">{formatAmount(info.getValue() as string)}</div>
                ),
            },
            ...(hasResultTicket
                ? [
                      {
                          accessorKey: "totalWinner",
                          header: () => <span className="normal-case">รวมรางวัล</span>,
                          // allow sorting for this column so users can sort by winner amount
                          cell: (info: any) => (
                              <div className={info.row.original.totalWinner && info.row.original.totalWinner !== "0" ? "text-sm text-green-700" : "text-sm text-gray-700"}>
                                {formatAmount(info.getValue() as string)}
                              </div>
                          ),
                      } as ColumnDef<Bill>,
                  ]
                : []),
            {
                accessorKey: "createdAt",
                header: "วันที่สร้าง",
                cell: (info: any) => (
                    <div className="text-sm text-gray-500">
                        {dayjs(info.getValue() as string).tz("Asia/Bangkok").format("MMM D, YYYY HH:mm:ss")}
                    </div>
                ),
            },
            {
                id: "actions",
                header: "Actions",
                enableSorting: false,
                cell: ({ row }: any) => {
                    const isEditable =
                        row.original.ticketStatus === 1 &&
                        row.original.ticketEndDate &&
                        dayjs(row.original.ticketEndDate).isAfter(dayjs());

                    if (!isEditable) {
                        return (
                            <ActionIconButtons
                                viewHref={`/bills/form?id=${row.original.id}`}
                            />
                        );
                    }

                    return (
                        <ActionIconButtons
                            onEdit={() => (window.location.href = `/bills/form?id=${row.original.id}`)}
                            // viewHref={`/bills/form?id=${row.original.id}`}
                            onDelete={() => handleDelete(row.original.id)}
                        />
                    );
                },
            },
        ],
        [pagination.page, pagination.limit, isSuperadmin, hasResultTicket],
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
                    <h1 className="text-2xl font-semibold text-gray-900">Manage Bills</h1>
                    <p className="mt-1 text-sm text-gray-500">View and manage bills</p>
                </div>
            </div>

            <BillSearchForm isSuperadmin={isSuperadmin} onSearch={handleSearch} />

            <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                {isLoading && (
                    <div className="flex items-center justify-center py-8 text-sm text-gray-500">
                        Loading...
                    </div>
                )}
                {!isLoading && (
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
                            <tbody>
                                {table.getRowModel().rows.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={columns.length}
                                            className="px-6 py-8 text-center text-sm text-gray-400"
                                        >
                                            ไม่พบข้อมูล
                                        </td>
                                    </tr>
                                ) : (
                                    table.getRowModel().rows.map((row: any) => (
                                        <tr key={row.id} className="border-b last:border-b-0">
                                            {row.getVisibleCells().map((cell: any) => (
                                                <td key={cell.id} className="px-6 py-3 align-top text-sm">
                                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                </td>
                                            ))}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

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
                        rangeLabel={(from, to, total) => (
                            <>
                                แสดง <span className="font-medium">{from}</span>–
                                <span className="font-medium">{to}</span> จาก <span className="font-medium">{total}</span> รายการ
                            </>
                        )}
                    />
                )}
            </div>

            <ConfirmDeleteModal
                open={deleteConfirmOpen}
                title="Confirm delete"
                message={`Are you sure to delete bill #${deletingLabel}?`}
                onCancel={() => setDeleteConfirmOpen(false)}
                onConfirm={confirmDelete}
                isLoading={isDeleting}
            />
        </div>
    );
}
