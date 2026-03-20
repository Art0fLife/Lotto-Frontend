"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "../context/SidebarContext";
import { getStoredUserData } from "@/lib/api";

const GridIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M9.6 3H4.8C3.80589 3 3 3.80589 3 4.8V9.6C3 10.5941 3.80589 11.4 4.8 11.4H9.6C10.5941 11.4 11.4 10.5941 11.4 9.6V4.8C11.4 3.80589 10.5941 3 9.6 3Z"
      fill="currentColor"
    />
    <path
      d="M19.2 3H14.4C13.4059 3 12.6 3.80589 12.6 4.8V9.6C12.6 10.5941 13.4059 11.4 14.4 11.4H19.2C20.1941 11.4 21 10.5941 21 9.6V4.8C21 3.80589 20.1941 3 19.2 3Z"
      fill="currentColor"
    />
    <path
      d="M9.6 12.6H4.8C3.80589 12.6 3 13.4059 3 14.4V19.2C3 20.1941 3.80589 21 4.8 21H9.6C10.5941 21 11.4 20.1941 11.4 19.2V14.4C11.4 13.4059 10.5941 12.6 9.6 12.6Z"
      fill="currentColor"
    />
    <path
      d="M19.2 12.6H14.4C13.4059 12.6 12.6 13.4059 12.6 14.4V19.2C12.6 20.1941 13.4059 21 14.4 21H19.2C20.1941 21 21 20.1941 21 19.2V14.4C21 13.4059 20.1941 12.6 19.2 12.6Z"
      fill="currentColor"
    />
  </svg>
);

const HorizontalDots = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="6" cy="12" r="1.5" fill="currentColor" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <circle cx="18" cy="12" r="1.5" fill="currentColor" />
  </svg>
);

const SettingsIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M19.4 15C19.2669 15.3016 19.2272 15.6362 19.286 15.9606C19.3448 16.285 19.4995 16.5843 19.73 16.82L19.79 16.88C19.976 17.0657 20.1235 17.2863 20.2241 17.5291C20.3248 17.7719 20.3766 18.0322 20.3766 18.295C20.3766 18.5578 20.3248 18.8181 20.2241 19.0609C20.1235 19.3037 19.976 19.5243 19.79 19.71C19.6043 19.896 19.3837 20.0435 19.1409 20.1441C18.8981 20.2448 18.6378 20.2966 18.375 20.2966C18.1122 20.2966 17.8519 20.2448 17.6091 20.1441C17.3663 20.0435 17.1457 19.896 16.96 19.71L16.9 19.65C16.6643 19.4195 16.365 19.2648 16.0406 19.206C15.7162 19.1472 15.3816 19.1869 15.08 19.32C14.7842 19.4468 14.532 19.6572 14.3543 19.9255C14.1766 20.1938 14.0813 20.5082 14.08 20.83V21C14.08 21.5304 13.8693 22.0391 13.4942 22.4142C13.1191 22.7893 12.6104 23 12.08 23C11.5496 23 11.0409 22.7893 10.6658 22.4142C10.2907 22.0391 10.08 21.5304 10.08 21V20.91C10.0723 20.579 9.96512 20.258 9.77251 19.9887C9.5799 19.7194 9.31074 19.5143 9 19.4C8.69838 19.2669 8.36381 19.2272 8.03941 19.286C7.71502 19.3448 7.41568 19.4995 7.18 19.73L7.12 19.79C6.93425 19.976 6.71368 20.1235 6.47088 20.2241C6.22808 20.3248 5.96783 20.3766 5.705 20.3766C5.44217 20.3766 5.18192 20.3248 4.93912 20.2241C4.69632 20.1235 4.47575 19.976 4.29 19.79C4.10405 19.6043 3.95653 19.3837 3.85588 19.1409C3.75523 18.8981 3.70343 18.6378 3.70343 18.375C3.70343 18.1122 3.75523 17.8519 3.85588 17.6091C3.95653 17.3663 4.10405 17.1457 4.29 16.96L4.35 16.9C4.58054 16.6643 4.73519 16.365 4.794 16.0406C4.85282 15.7162 4.81312 15.3816 4.68 15.08C4.55324 14.7842 4.34276 14.532 4.07447 14.3543C3.80618 14.1766 3.49179 14.0813 3.17 14.08H3C2.46957 14.08 1.96086 13.8693 1.58579 13.4942C1.21071 13.1191 1 12.6104 1 12.08C1 11.5496 1.21071 11.0409 1.58579 10.6658C1.96086 10.2907 2.46957 10.08 3 10.08H3.09C3.42099 10.0723 3.742 9.96512 4.0113 9.77251C4.28059 9.5799 4.48572 9.31074 4.6 9C4.73312 8.69838 4.77282 8.36381 4.714 8.03941C4.65519 7.71502 4.50054 7.41568 4.27 7.18L4.21 7.12C4.02405 6.93425 3.87653 6.71368 3.77588 6.47088C3.67523 6.22808 3.62343 5.96783 3.62343 5.705C3.62343 5.44217 3.67523 5.18192 3.77588 4.93912C3.87653 4.69632 4.02405 4.47575 4.21 4.29C4.39575 4.10405 4.61632 3.95653 4.85912 3.85588C5.10192 3.75523 5.36217 3.70343 5.625 3.70343C5.88783 3.70343 6.14808 3.75523 6.39088 3.85588C6.63368 3.95653 6.85425 4.10405 7.04 4.29L7.1 4.35C7.33568 4.58054 7.63502 4.73519 7.95941 4.794C8.28381 4.85282 8.61838 4.81312 8.92 4.68H9C9.29577 4.55324 9.54802 4.34276 9.72569 4.07447C9.90337 3.80618 9.99872 3.49179 10 3.17V3C10 2.46957 10.2107 1.96086 10.5858 1.58579C10.9609 1.21071 11.4696 1 12 1C12.5304 1 13.0391 1.21071 13.4142 1.58579C13.7893 1.96086 14 2.46957 14 3V3.09C14.0013 3.41179 14.0966 3.72618 14.2743 3.99447C14.452 4.26276 14.7042 4.47324 15 4.6C15.3016 4.73312 15.6362 4.77282 15.9606 4.714C16.285 4.65519 16.5843 4.50054 16.82 4.27L16.88 4.21C17.0657 4.02405 17.2863 3.87653 17.5291 3.77588C17.7719 3.67523 18.0322 3.62343 18.295 3.62343C18.5578 3.62343 18.8181 3.67523 19.0609 3.77588C19.3037 3.87653 19.5243 4.02405 19.71 4.21C19.896 4.39575 20.0435 4.61632 20.1441 4.85912C20.2448 5.10192 20.2966 5.36217 20.2966 5.625C20.2966 5.88783 20.2448 6.14808 20.1441 6.39088C20.0435 6.63368 19.896 6.85425 19.71 7.04L19.65 7.1C19.4195 7.33568 19.2648 7.63502 19.206 7.95941C19.1472 8.28381 19.1869 8.61838 19.32 8.92V9C19.4468 9.29577 19.6572 9.54802 19.9255 9.72569C20.1938 9.90337 20.5082 9.99872 20.83 10H21C21.5304 10 22.0391 10.2107 22.4142 10.5858C22.7893 10.9609 23 11.4696 23 12C23 12.5304 22.7893 13.0391 22.4142 13.4142C22.0391 13.7893 21.5304 14 21 14H20.91C20.5882 14.0013 20.2738 14.0966 20.0055 14.2743C19.7372 14.452 19.5268 14.7042 19.4 15Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const UsersIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89317 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const TicketIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 9V7a2 2 0 0 1 2-2h3" />
    <path d="M21 9V7a2 2 0 0 0-2-2h-3" />
    <path d="M3 15v2a2 2 0 0 0 2 2h3" />
    <path d="M21 15v2a2 2 0 0 1-2 2h-3" />

    {/* notch effect */}
    <path d="M3 9a3 3 0 0 0 0 6" />
    <path d="M21 9a3 3 0 0 1 0 6" />

    {/* dashed center */}
    <path d="M12 7v10" strokeDasharray="3 3" />
  </svg>
);

const LimitNumberIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* body */}
    <rect x="4" y="11" width="16" height="9" rx="2" />

    {/* shackle */}
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

const BillIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* paper */}
    <path d="M6 2h12v20l-3-2-3 2-3-2-3 2V2z" />

    {/* lines */}
    <path d="M9 7h6" />
    <path d="M9 11h6" />
    <path d="M9 15h4" />
  </svg>
);

const BetIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* ตัวลูกเต๋า */}
    <rect x="3" y="3" width="18" height="18" rx="4" />

    {/* dots */}
    <circle cx="8" cy="8" r="1" />
    <circle cx="16" cy="16" r="1" />
    <circle cx="8" cy="16" r="1" />
    <circle cx="16" cy="8" r="1" />
    <circle cx="12" cy="12" r="1" />
  </svg>
);

const ChevronIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
  >
    <path
      d="M6 9L12 15L18 9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();
  const [userRoleId, setUserRoleId] = useState<number>(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const storedUserData = getStoredUserData();
    if (storedUserData) {
      try {
        const user = JSON.parse(storedUserData);
        setUserRoleId(user.roleId ?? user.role_id ?? 0);
      } catch (error) {
        console.error("Failed to parse user_data:", error);
      }
    }
  }, []);

  const isActive = (path: string) => path === pathname;

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${isExpanded || isMobileOpen
          ? "w-[290px]"
          : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
          }`}
      >
        <Link href="/dashboard">
          {isExpanded || isHovered || isMobileOpen ? (
            <h1 className="text-2xl font-bold text-gray-900">
              Lotto App
            </h1>
          ) : (
            <div className="text-2xl font-bold text-gray-900">
              L
            </div>
          )}
        </Link>
      </div>

      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                  }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "MENU"
                ) : (
                  <HorizontalDots />
                )}
              </h2>

              <ul className="flex flex-col gap-4">
                <li>
                  <Link
                    href="/dashboard"
                    className={`menu-item group ${pathname.startsWith("/dashboard")
                        ? "menu-item-active"
                        : "menu-item-inactive"
                      } ${!isExpanded && !isHovered
                        ? "lg:justify-center"
                        : "lg:justify-start"
                      }`}
                  >
                    <span
                      className={`${pathname.startsWith("/dashboard")
                          ? "menu-item-icon-active"
                          : "menu-item-icon-inactive"
                        }`}
                    >
                      <GridIcon />
                    </span>
                    {(isExpanded || isHovered || isMobileOpen) && (
                      <span className="menu-item-text">Dashboard</span>
                    )}
                  </Link>
                </li>

                <li>
                  <Link
                    href="/bets"
                    className={`menu-item group ${pathname.startsWith("/bets")
                        ? "menu-item-active"
                        : "menu-item-inactive"
                      } ${!isExpanded && !isHovered
                        ? "lg:justify-center"
                        : "lg:justify-start"
                      }`}
                  >
                    <span
                      className={`${pathname.startsWith("/bets")
                          ? "menu-item-icon-active"
                          : "menu-item-icon-inactive"
                        }`}
                    >
                      <BetIcon />
                    </span>
                    {(isExpanded || isHovered || isMobileOpen) && (
                      <span className="menu-item-text">Bets</span>
                    )}
                  </Link>
                </li>

                <li>
                  <Link
                    href="/bills"
                    className={`menu-item group ${pathname.startsWith("/bills")
                        ? "menu-item-active"
                        : "menu-item-inactive"
                      } ${!isExpanded && !isHovered
                        ? "lg:justify-center"
                        : "lg:justify-start"
                      }`}
                  >
                    <span
                      className={`${pathname.startsWith("/bills")
                          ? "menu-item-icon-active"
                          : "menu-item-icon-inactive"
                        }`}
                    >
                      <BillIcon />
                    </span>
                    {(isExpanded || isHovered || isMobileOpen) && (
                      <span className="menu-item-text">Bills</span>
                    )}
                  </Link>
                </li>

                {userRoleId === 1 && (
                  <li>
                    <button
                      onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                      className={`menu-item group w-full ${pathname.startsWith("/settings")
                          ? "menu-item-active"
                          : "menu-item-inactive"
                        } ${!isExpanded && !isHovered
                          ? "lg:justify-center"
                          : "lg:justify-between"
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`${pathname.startsWith("/settings")
                              ? "menu-item-icon-active"
                              : "menu-item-icon-inactive"
                            }`}
                        >
                          <SettingsIcon />
                        </span>
                        {(isExpanded || isHovered || isMobileOpen) && (
                          <span className="menu-item-text">Settings</span>
                        )}
                      </div>
                      {(isExpanded || isHovered || isMobileOpen) && (
                        <ChevronIcon isOpen={isSettingsOpen} />
                      )}
                    </button>

                    {(isSettingsOpen || pathname.startsWith("/settings")) && (isExpanded || isHovered || isMobileOpen) && (
                      <ul className="mt-2 ml-9 flex flex-col gap-2">
                        <li>
                          <Link
                            href="/settings/users"
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive("/settings/users")
                                ? "bg-brand-50 text-brand-600 font-medium"
                                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                              }`}
                          >
                            <UsersIcon />
                            <span>Manage Users</span>
                          </Link>
                        </li>
                        <li>
                          <Link
                            href="/settings/tickets"
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive("/settings/tickets")
                                ? "bg-brand-50 text-brand-600 font-medium"
                                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                              }`}
                          >
                            <TicketIcon />
                            <span>Lotto Tickets</span>
                          </Link>
                        </li>
                        <li>
                          <Link
                            href="/settings/limit-numbers"
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive("/settings/limit-numbers")
                                ? "bg-brand-50 text-brand-600 font-medium"
                                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                              }`}
                          >
                            <LimitNumberIcon />
                            <span>Limit Numbers</span>
                          </Link>
                        </li>
                        {/* Block Number removed */}
                      </ul>
                    )}
                  </li>
                )}
              </ul>
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
