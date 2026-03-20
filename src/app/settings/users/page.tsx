"use client";

import { useEffect, useState, useMemo } from "react";
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    flexRender,
    ColumnDef,
    SortingState,
} from "@tanstack/react-table";
import api from "@/lib/api";
import AdminModal from "@/components/admin/AdminModal";
import { ToastProvider } from "@/components/ui/ToastContext";
import ActionIconButtons from "@/components/ui/ActionIconButtons";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import Pagination from "@/components/ui/Pagination";
import dayjs from "dayjs";

type Admin = {
    id: number;
    name: string;
    email: string;
    roleId: number;
    status: number;
    createdAt: string;
    updatedAt: string;
};

type PaginationInfo = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
};

const getRoleName = (roleId: number) => {
    if (roleId === 1) return "Superadmin";
    if (roleId === 2) return "Admin";
    if (roleId === 3) return "User";
    return "Unknown";
};

const getStatusBadge = (status: number) => {
    if (status === 1) {
        return (
            <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                Active
            </span>
        );
    }
    return (
        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
            Inactive
        </span>
    );
};

export default function ManageUsersPage() {
    const [data, setData] = useState<Admin[]>([]);
    const [pagination, setPagination] = useState<PaginationInfo>({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [sorting, setSorting] = useState<SortingState>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<"add" | "edit">("add");
    const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null);
    const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [deletingAdminId, setDeletingAdminId] = useState<number | null>(null);
    const [deletingAdminName, setDeletingAdminName] = useState<string>("");
    const [isDeleting, setIsDeleting] = useState(false);

    const showToast = (type: "success" | "error", message: string) => {
        setToast({ type, message });
        setTimeout(() => setToast(null), 4000);
    };

    const fetchAdmins = async (page: number, limit: number, searchTerm?: string) => {
        setIsLoading(true);
        try {
            const body: any = { page, limit };
            if (searchTerm) body.search = searchTerm;

            if (sorting && sorting.length > 0) {
                body.orderBy = sorting[0].id;
                body.order = sorting[0].desc ? "desc" : "asc";
            } else {
                body.orderBy = "updatedAt";
                body.order = "desc";
            }

            const response = await api.post("/api/admins/data-list", body);
            setData(response.data.data);
            setPagination(response.data.pagination);
        } catch (error) {
            console.error("Failed to fetch admins:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAdmins(pagination.page, pagination.limit, search);
    }, [pagination.page, pagination.limit, sorting]);

    const handleSearch = () => {
        fetchAdmins(1, pagination.limit, search);
    };

    const handleDelete = async (id: number) => {
        const admin = data.find((a) => a.id === id);
        setDeletingAdminId(id);
        setDeletingAdminName(admin?.name || "");
        setDeleteConfirmOpen(true);
    };

    const confirmDelete = async () => {
        if (!deletingAdminId) return;

        setIsDeleting(true);
        try {
            await api.delete(`/api/admins/${deletingAdminId}`);
            showToast("success", "ลบผู้ใช้สำเร็จ");
            setDeleteConfirmOpen(false);
            setDeletingAdminId(null);
            fetchAdmins(pagination.page, pagination.limit, search);
        } catch (error) {
            console.error("Failed to delete admin:", error);
            showToast("error", "ลบผู้ใช้ไม่สำเร็จ");
        } finally {
            setIsDeleting(false);
        }
    };

    const openAddModal = () => {
        setModalMode("add");
        setEditingAdmin(null);
        setIsModalOpen(true);
    };

    const openEditModal = (admin: Admin) => {
        setModalMode("edit");
        setEditingAdmin(admin);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const columns = useMemo<ColumnDef<Admin>[]>(
        () => [
            {
                id: "no",
                header: "No.",
                enableSorting: false,
                cell: ({ row }: any) => (pagination.page - 1) * pagination.limit + row.index + 1,
            },
            {
                accessorKey: "name",
                header: "Name",
                cell: (info: any) => (
                    <div className="font-medium text-gray-900">{info.getValue() as string}</div>
                ),
            },
            {
                accessorKey: "email",
                header: "Email",
                cell: (info: any) => (
                    <div className="text-gray-600">{info.getValue() as string}</div>
                ),
            },
            {
                accessorKey: "roleId",
                header: "Role",
                cell: (info: any) => (
                    <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                        {getRoleName(info.getValue() as number)}
                    </span>
                ),
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: (info: any) => getStatusBadge(info.getValue() as number),
            },
            {
                accessorKey: "updatedAt",
                header: "Updated At",
                cell: (info: any) => {
                    const date = new Date(info.getValue() as string);
                    return (
                        <div className="text-sm text-gray-500">
                            {dayjs(date).format("MMM DD YYYY HH:mm:ss")}
                        </div>
                    );
                },
            },
            {
                id: "actions",
                header: "Actions",
                enableSorting: false,
                cell: ({ row }: any) => (
                    <ActionIconButtons
                        onEdit={() => openEditModal(row.original)}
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
                    <h1 className="text-2xl font-semibold text-gray-900">Manage Users</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        View and manage all admin users in the system
                    </p>
                </div>
                    <button
                        type="button"
                        onClick={openAddModal}
                        className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
                    >
                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Add Admin
                </button>
            </div>

                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex gap-3">
                        <input
                            type="text"
                            name="globalSearch"
                            autoComplete="off"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                            className="h-10 flex-1 rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 outline-none transition focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10"
                        />
                        <button
                            type="button"
                            onClick={handleSearch}
                            className="rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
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
                            ) : data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={columns.length}
                                        className="px-6 py-12 text-center text-sm text-gray-500"
                                    >
                                        No admins found
                                    </td>
                                </tr>
                            ) : (
                                table.getRowModel().rows.map((row: any) => (
                                    <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                                        {row.getVisibleCells().map((cell: any) => (
                                            <td key={cell.id} className="px-6 py-4 text-sm">
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )}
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

            {isModalOpen && (
                <ToastProvider>
                    <AdminModal
                        open={isModalOpen}
                        mode={modalMode}
                        admin={editingAdmin}
                        onClose={closeModal}
                        onSaved={(msg: string) => {
                            fetchAdmins(pagination.page, pagination.limit, search);
                        }}
                    />
                </ToastProvider>
            )}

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
                title="Delete User"
                itemName={deletingAdminName}
                message={`Are you sure you want to delete "${deletingAdminName}"? This action cannot be undone.`}
                isLoading={isDeleting}
                onConfirm={confirmDelete}
                onCancel={() => {
                    setDeleteConfirmOpen(false);
                    setDeletingAdminId(null);
                }}
            />
        </div>
    );
}
