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
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import ActionIconButtons from "@/components/ui/ActionIconButtons";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import { useToast } from "@/components/ui/ToastContext";
import AddBetModal from "@/components/bet/AddBetModal";
import BetSearchForm, { BetSearchFilters } from "@/components/bet/BetSearchForm";
import Pagination from "@/components/ui/Pagination";
import { formatAmount } from "@/lib/format";

dayjs.extend(utc);
dayjs.extend(timezone);

type Bet = {
  id: string;
  adminId: number;
  adminName: string | null;
  billId: string;
  ticketTitle?: string | { title?: string } | null;
  ticketStartDate?: string | null;
  ticketEndDate?: string | null;
  ticketStatus?: number | null;
  rowNumber: number;
  lottoCategoryId: number;
  categoryName: string | null;
  code: string;
  amount: string;
  isLimitNumber: boolean;
  winnerAmount?: string;
  createdAt: string;
  updatedAt?: string;
};

type PaginationInfo = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const EMPTY_FILTERS: BetSearchFilters = {
  ticketId: "",
  adminIdFilter: "",
  code: "",
  billId: "",
  lottoCategoryId: "",
  isWinner: false,
};

export default function ManageBetsPage() {
  const [data, setData] = useState<Bet[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<BetSearchFilters>(EMPTY_FILTERS);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletingBillId, setDeletingBillId] = useState<string | null>(null);
  const [deletingLabel, setDeletingLabel] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSuperadmin, setIsSuperadmin] = useState(false);
  const [allowBet, setAllowBet] = useState(false);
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

      // fetch allowBet setting from server
      api.get("/api/bets/allow-bet").then((res) => {
        setAllowBet(res.data.allowBet);
        if (!res.data.allowBet) {
          toast.show("error", "ตอนนี้ไม่สามารถทำรายการได้เนื่องจากไม่มีตั๋วที่เปิดรับอยู่");
        }
      }).catch(() => {
        toast.show("error", "ไม่สามารถตรวจสอบสถานะการเปิดรับ bet ได้");
      });
    }
  }, []);

  const fetchBets = async (page: number, limit: number, activeFilters: BetSearchFilters) => {
    setIsLoading(true);
    try {
      const body: any = { page, limit };

      if (sorting.length > 0) {
        body.orderBy = sorting.map(s => s.id);
        body.order = sorting.map(s => s.desc ? "desc" : "asc");
      } else {
        body.orderBy = ["ticketId", "billId", "rowNumber"];
        body.order = ["desc", "desc", "desc"];
      }

      if (activeFilters.ticketId) body.ticketId = Number(activeFilters.ticketId);
      if (activeFilters.adminIdFilter) body.adminIdFilter = Number(activeFilters.adminIdFilter);
      if (activeFilters.code) body.code = activeFilters.code;
      if (activeFilters.billId) body.billId = Number(activeFilters.billId);
      if (activeFilters.lottoCategoryId) body.lottoCategoryId = Number(activeFilters.lottoCategoryId);
      if (activeFilters.isWinner) body.isWinner = activeFilters.isWinner;

      const res = await api.post("/api/bets/data-list", body);
      setData(res.data.data);
      setPagination(res.data.pagination);
    } catch (e) {
      console.error(e);
      toast.show("error", "โหลดรายการ bets ไม่สำเร็จ");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (filters.ticketId) {
      fetchBets(pagination.page, pagination.limit, filters);
    }
    // fetchBets(pagination.page, pagination.limit, filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, pagination.limit, sorting]);

  const handleSearch = (newFilters: BetSearchFilters) => {
    setFilters(newFilters);
    fetchBets(1, pagination.limit, newFilters);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleDelete = (id: string | number, billId?: string | number) => {
    const idStr = String(id);
    const billIdStr = billId !== undefined && billId !== null ? String(billId) : null;
    console.log("Preparing to delete bet with id:", idStr, "and billId:", billIdStr);
    setDeletingId(idStr);
    setDeletingBillId(billIdStr);
    setDeletingLabel(idStr);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    console.log("Deleting bet with id:", deletingId, "and billId:", deletingBillId);

    try {
      await api.post(`/api/bets/delete`, {
        id: deletingId,
        bill_id: deletingBillId ? Number(deletingBillId) : undefined,
      });
      toast.show("success", "ลบ Bet สำเร็จ");
      setDeleteConfirmOpen(false);
      setDeletingId(null);
      setDeletingBillId(null);
      fetchBets(pagination.page, pagination.limit, filters);
    } catch (e) {
      toast.show("error", "ลบ Bet ไม่สำเร็จ");
    } finally {
      setIsDeleting(false);
    }
  };

  const hasResultTicket = useMemo(() => data.some((b) => b.ticketStatus === 3), [data]);

  const columns = useMemo<ColumnDef<Bet>[]>(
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
          } as ColumnDef<Bet>,
        ]
        : []),
      {
        accessorKey: "billId",
        header: "บิล",
      },
      {
        accessorKey: "ticketTitle",
        header: "งวด",
        cell: (info: any) => {
          const value = info.getValue() as Bet["ticketTitle"];
          const label =
            typeof value === "string"
              ? value
              : value && typeof value === "object"
                ? value.title ?? "-"
                : "-";
          return <div className="font-medium text-gray-900">{label}</div>;
        },
      },
      {
        accessorKey: "rowNumber",
        header: "แถว",
      },
      {
        accessorKey: "categoryName",
        header: "ประเภท",
        cell: (info: any) => <span>{info.getValue() as string}</span>,
      },
      {
        accessorKey: "code",
        header: "หมายเลข",
      },
      {
        accessorKey: "amount",
        header: "จำนวนเงิน",
        cell: (info: any) => (
          <div className="text-sm text-gray-700">{info.getValue() as string}</div>
        ),
      },
      ...(hasResultTicket
        ? [
          {
            accessorKey: "winnerAmount",
            header: () => <span className="normal-case">รวมรางวัล</span>,
            // allow sorting for this column so users can sort by winner amount
            cell: (info: any) => (
              <div className={info.row.original.winnerAmount && info.row.original.winnerAmount !== "0" ? "text-sm text-green-700" : "text-sm text-gray-700"}>
                {formatAmount(info.getValue() as string)} {info.row.original.isLimitNumber ? "(เลขอั้น)" : ""}
              </div>
            ),
          } as ColumnDef<Bet>,
        ]
        : []),
      {
        accessorKey: "createdAt",
        header: "วันที่สร้าง",
        cell: (info: any) => (
          <div className="text-sm text-gray-500">
            {dayjs(info.getValue() as string)
              .tz("Asia/Bangkok")
              .format("MMM D, YYYY HH:mm:ss")}
          </div>
        ),
      },
      ...(!hasResultTicket
        ? [
          {
            id: "actions",
            header: "Actions",
            enableSorting: false,
            cell: ({ row }: any) => {
              if (row.original.ticketStatus === 1 && row.original.ticketEndDate && dayjs(row.original.ticketEndDate) > dayjs())
                return <ActionIconButtons
                  onEdit={() => (window.location.href = `/bets/form?id=${row.original.id}`)}
                  onDelete={() => handleDelete(row.original.id, row.original.billId)}
                />;
            },
          } as ColumnDef<Bet>,
        ]
        : []),

    ],
    [pagination.page, pagination.limit, isSuperadmin, hasResultTicket]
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
          <h1 className="text-2xl font-semibold text-gray-900">Manage Bets</h1>
          <p className="mt-1 text-sm text-gray-500">View and manage bets</p>
        </div>
        <button
          type="button"
          disabled={!allowBet || !!isSuperadmin}
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Add Bet
        </button>
      </div>

      <BetSearchForm isSuperadmin={isSuperadmin} onSearch={handleSearch} />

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
        message={`Are you sure to delete #${deletingLabel}?`}
        onCancel={() => setDeleteConfirmOpen(false)}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
      />

      <AddBetModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSaved={() => fetchBets(1, pagination.limit, filters)}
      />
    </div>
  );
}
