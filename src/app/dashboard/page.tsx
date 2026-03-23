"use client";

import { useEffect, useMemo, useState } from "react";
import api, { getStoredUserData } from "@/lib/api";

type DashboardUser = {
  id?: number;
  name?: string;
  email?: string;
  roleId?: number;
  role_id?: number;
};

type SummaryCode = {
  code: string;
  isLimit: boolean;
  amount: number;
};

type SummaryCategory = {
  lottoCategoryId: number;
  lottoCategoryName: string | null;
  codes: SummaryCode[];
};

type SummaryTicket = {
  ticketId: number;
  ticketTitle: string | null;
  totalAmount: number;
  totalWinner: number;
  lottoCategories: SummaryCategory[];
};

type SummaryResponse = {
  data: SummaryTicket[];
};

type TicketOption = {
  id: number;
  title: string;
};

function getRoleName(roleId: number) {
  if (roleId === 1) return "Superadmin";
  if (roleId === 2) return "Admin";
  if (roleId === 3) return "User";
  return "Unknown";
}

export default function DashboardPage() {
  const [user, setUser] = useState<DashboardUser | null>(null);
  const [summary, setSummary] = useState<SummaryTicket[]>([]);
  const [ticketOptions, setTicketOptions] = useState<TicketOption[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string>("");
  const [topN, setTopN] = useState<number>(10);
  const [isLoadingSummary, setIsLoadingSummary] = useState<boolean>(true);
  const [summaryError, setSummaryError] = useState<string>("");
  const [excessAmount, setExcessAmount] = useState<number>(500);
  

  const amountFormatter = useMemo(
    () =>
      new Intl.NumberFormat("th-TH", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }),
    [],
  );

  useEffect(() => {
    const storedUserData = getStoredUserData();
    if (!storedUserData) return;

    try {
      const parsedUser = JSON.parse(storedUserData) as DashboardUser;
      setUser(parsedUser);
    } catch (error) {
      console.error("Failed to parse user_data from storage", error);
    }
  }, []);

  const loadSummary = async (ticketIdValue: string, overBet: number, topNValue: number) => {
    setIsLoadingSummary(true);
    setSummaryError("");

    try {
      const params: Record<string, number> = { topN: topNValue, overBet: overBet };
      if (ticketIdValue !== "all") {
        const numericTicketId = Number(ticketIdValue);
        if (Number.isInteger(numericTicketId) && numericTicketId > 0) {
          params.ticketId = numericTicketId;
        }
      }
      const response = await api.get<SummaryResponse>("/api/summary/bills", { params });
      setSummary(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch {
      setSummaryError("โหลดข้อมูล summary ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      setSummary([]);
    } finally {
      setIsLoadingSummary(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchTicketOptions = async () => {
      try {
        const response = await api.get<Array<{ id: number; title: string; status: number }>>("/api/tickets");
        if (!isMounted) return;

        const all = Array.isArray(response.data)
          ? response.data.map((ticket) => ({
            id: Number(ticket.id),
            title: String(ticket.title ?? ""),
            status: Number(ticket.status ?? 0),
          }))
          : [];

        // Only include tickets with status 1 or 3
        const options = all.filter((ticket) => Number.isInteger(ticket.id) && ticket.id > 0 && [1, 3].includes(ticket.status)).map((t) => ({ id: t.id, title: t.title }));

        setTicketOptions(options);

        if (options.length > 0) {
          const latestTicket = options.reduce((latest, current) => (current.id > latest.id ? current : latest));
          const latestIdStr = String(latestTicket.id);
          setSelectedTicketId(latestIdStr);
          loadSummary(latestIdStr, excessAmount, topN);
        } else {
          setIsLoadingSummary(false);
          // setSelectedTicketId("all");
          // loadSummary("all", excessAmount, topN);
        }
      } catch {
        // if (!isMounted) return;
        // setTicketOptions([]);
        // setSelectedTicketId("all");
        // loadSummary("all", excessAmount, topN);
      }
    };

    fetchTicketOptions();

    return () => {
      isMounted = false;
    };
  }, []);

  // NOTE: Do not automatically reload when `selectedTicketId`, `excessAmount`,
  // or `topN` change. The user must click Refresh to load new values.

  const roleId = useMemo(() => {
    if (!user) return 0;
    return user.roleId ?? user.role_id ?? 0;
  }, [user]);

  const roleName = getRoleName(roleId);

  const ticketCount = summary.length;
  const grandTotalAmount = summary.reduce((sum, ticket) => sum + Number(ticket.totalAmount || 0), 0);
  const grandTotalWinner = summary.reduce((sum, ticket) => sum + Number(ticket.totalWinner || 0), 0);

  // functoin to calculate winner amount for each code based on lottoCategoryId and isLimit
  // categoryId 1,2 * 70, categoryId 3 * 400, categoryId 5 * 80, categoryId 6 * 3, categoryId 7 * 2 but isLimitNumber will reduce winner amount by half
  const calculateWinnerAmount = (lottoCategoryId: number, amount: number, isLimit: boolean) => {
    let baseAmount = amount;
    switch (lottoCategoryId) {
      case 1:
      case 2:

        baseAmount = baseAmount * (isLimit ? 50 : 70);
        break;
      case 3:
        baseAmount = baseAmount * (isLimit ? 200 : 400);
        break;
      case 5:
        baseAmount = baseAmount * (isLimit ? 50 : 80);
        break;
      case 6:
        baseAmount = baseAmount * (isLimit ? 1.5 : 3);
        break;
      case 7:
        baseAmount = baseAmount * (isLimit ? 1 : 2);
        break;
      default:
        break;
    }
    return baseAmount;
  }

  // function to calculate seller amount for each code based on lottoCategoryId and isLimit
  const calculateSellerAmount = (baseAmount: number, totalWinnerAmount: number, excessAmount: number, lottoCategoryId: number, isLimit: boolean) => {
    let remain  = totalWinnerAmount - excessAmount;
    console.log("calculateSellerAmount", { baseAmount, totalWinnerAmount, excessAmount, lottoCategoryId, isLimit, remain });
    switch (lottoCategoryId) {
      case 1:
      case 2:

        remain = (baseAmount - remain) / (isLimit ? 50 : 70);
        break;
      case 3:
        remain = (baseAmount - remain) / (isLimit ? 200 : 400);
        break;
      case 5:
        remain = (baseAmount - remain) / (isLimit ? 50 : 80);
        break;
      case 6:
        remain = (baseAmount - remain) / (isLimit ? 1.5 : 3);
        break;
      case 7:
        remain = (baseAmount - remain) / (isLimit ? 1 : 2);
        break;
      default:
        break;
    }
    return remain;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-2 text-2xl font-semibold text-black-900">Dashboard</h1>
        <p className="text-sm text-black-500">
          Welcome {user?.name || "User"} ({roleName})
        </p>
      </div>

      {roleId === 1 && (
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-black-900">Superadmin Panel</h2>
          <p className="text-sm text-black-600">
            You can view system health, manage all admins, and access global reports.
          </p>
        </section>
      )}

      {roleId === 2 && (
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-black-900">Admin Panel</h2>
          <p className="text-sm text-black-600">
            You can manage daily operations, monitor active users, and review transaction flow.
          </p>
        </section>
      )}

      {roleId === 3 && (
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-black-900">User Panel</h2>
          <p className="text-sm text-black-600">
            You can view your activity, recent updates, and your personal dashboard summary.
          </p>
        </section>
      )}

      {!roleId && (
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="mb-2 text-lg font-semibold text-amber-900">Role Not Found</h2>
          <p className="text-sm text-amber-800">
            We cannot detect your role yet. Try signing out and signing in again.
          </p>
        </section>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-black-900">สรุปงวด</h2>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs text-black-600">งวด</label>
            <select
              value={selectedTicketId || "all"}
              onChange={(event) => setSelectedTicketId(event.target.value)}
              className="h-9 rounded-lg border border-gray-300 bg-white px-2 text-sm text-black-800"
            >
              {ticketOptions.map((ticket) => (
                <option key={ticket.id} value={String(ticket.id)}>
                  {ticket.title}
                </option>
              ))}
            </select>

            {roleId === 1 && (
              <>
                <label className="text-xs text-black-600">ยอดแทงเกิน</label>
                <input
                  type="number"
                  value={excessAmount}
                  onChange={(event) => setExcessAmount(Number(event.target.value))}
                  className="h-9 rounded-lg border border-gray-300 bg-white px-2 text-sm text-black-800"
                />
                <label className="text-xs text-black-600">Top N</label>
                <select
                  value={String(topN)}
                  onChange={(event) => setTopN(Number(event.target.value))}
                  className="h-9 rounded-lg border border-gray-300 bg-white px-2 text-sm text-black-800"
                >
                  <option value="5">Top 5</option>
                  <option value="10">Top 10</option>
                  <option value="20">Top 20</option>
                  <option value="50">Top 50</option>
                </select>
              </>
            )}

            <button
              type="button"
              onClick={() => loadSummary(selectedTicketId || "all", excessAmount, topN)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-black-700 hover:bg-gray-50"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {/* <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs text-black-500">จำนวนงวด</p>
            <p className="mt-1 text-xl font-semibold text-black-900">{ticketCount}</p>
          </div> */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs text-black-500">รวมยอดแทง</p>
            <p className="mt-1 text-xl font-semibold text-black-900">{amountFormatter.format(grandTotalAmount)}</p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs text-black-500">รวมยอดแทงลด 25%</p>
            <p className="mt-1 text-xl font-semibold text-black-900">{amountFormatter.format(grandTotalAmount * 0.75)}</p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs text-black-500">รวมยอดถูกรางวัล</p>
            <p className="mt-1 text-xl font-semibold text-black-900">{amountFormatter.format(grandTotalWinner)}</p>
          </div>
        </div>

        {isLoadingSummary && <p className="text-sm text-black-500">กำลังโหลดข้อมูล summary...</p>}

        {!isLoadingSummary && summaryError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{summaryError}</div>
        )}

        {!isLoadingSummary && !summaryError && summary.length === 0 && (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-black-600">ไม่พบข้อมูลสรุป</div>
        )}

        {!isLoadingSummary && !summaryError && summary.length > 0 && roleId === 1 && (
          <div className="space-y-4">
            {summary.map((ticket) => (
              <article key={ticket.ticketId} className="rounded-xl border border-gray-200">
                <div className="border-b border-gray-200 bg-gray-50 p-4">
                  <h3 className="text-base font-semibold text-black-900">
                    งวด {ticket.ticketTitle ? `- ${ticket.ticketTitle}` : ""}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-black-600">
                    <span>ยอดแทงทั้งหมด: {amountFormatter.format(Number(ticket.totalAmount || 0))}</span>
                    <span>ยอดถูกรางวัลทั้งหมด: {amountFormatter.format(Number(ticket.totalWinner || 0))}</span>
                  </div>
                </div>

                <div className="p-4">
                  {ticket.lottoCategories.length === 0 && (
                    <p className="text-sm text-black-500">ไม่มี code ที่ยอดรวม amount มากกว่าหรือเท่ากับ {amountFormatter.format(excessAmount)}</p>
                  )}

                  {ticket.lottoCategories.length > 0 && (
                    <div className="space-y-4">
                      {ticket.lottoCategories.map((category) => (
                        <div key={category.lottoCategoryId} className="rounded-lg border border-gray-200">
                          <div className="border-b border-gray-200 bg-white px-3 py-2 text-sm font-medium text-black-800">
                            {category.lottoCategoryName ?? `Category ${category.lottoCategoryId}`}
                          </div>
                          <div className="overflow-x-auto">
                            <table className="min-w-full table-fixed text-sm">
                              <colgroup>
                                <col className="w-1/4" />
                                <col className="w-1/4" />
                              </colgroup>
                              <thead>
                                <tr className="bg-gray-50 text-left text-xs uppercase tracking-normal text-black-500">
                                  <th className="px-3 py-2">หมายเลข</th>
                                  {/* <th className="px-3 py-2">เลขอั้น</th> */}
                                  <th className="px-3 py-2">จำนวนเงิน</th>
                                  <th className="px-3 py-2">จำนวนเงินถูกรางวัล</th>
                                  <th className="px-3 py-2">สถานะ</th>
                                  <th className="px-3 py-2">เกิน</th>
                                  <th className="px-3 py-2">ขายออก</th>
                                </tr>
                              </thead>
                              <tbody>
                                {category.codes.map((item) => {
                                  const isLimitText = item.isLimit ? " (เลขอั้น)" : "";
                                  const baseAmount = Number(item.amount || 0);
                                  const totalWinnerAmount = calculateWinnerAmount(category.lottoCategoryId, baseAmount, item.isLimit);
                                  const isExcess = totalWinnerAmount <= (grandTotalAmount * 0.75);
                                  const sellerAmount = !isExcess ? calculateSellerAmount(baseAmount,totalWinnerAmount, (grandTotalAmount * 0.75), category.lottoCategoryId, item.isLimit) : 0;

                                  return (
                                    <tr key={`${category.lottoCategoryId}-${item.code}`} className="border-t border-gray-100">
                                      <td className="px-3 py-2 font-mono text-black-900">{item.code + isLimitText}</td>
                                      <td className="px-3 py-2 text-black-700">{amountFormatter.format(baseAmount)}</td>
                                      <td className="px-3 py-2 text-black-700">{amountFormatter.format(totalWinnerAmount)}</td>
                                      <td>
                                        {isExcess ? (
                                          <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">ยอดแทงปกติ</span>

                                        ) : (
                                          <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700">ยอดแทงเกิน</span>
                                        )}
                                      </td>
                                      <td className="px-3 py-2 text-black-700">{amountFormatter.format(totalWinnerAmount - (grandTotalAmount * 0.75))}</td>
                                      <td className="px-3 py-2 text-black-700">
                                        { isExcess ? (
                                          <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700"></span>
                                        ) : (
                                          <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700">{amountFormatter.format(sellerAmount)}</span>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
