"use client";

import React from "react";

type ActionIconButtonsProps = {
  onView?: () => void;
  viewHref?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export default function ActionIconButtons({
  onView,
  viewHref,
  onEdit,
  onDelete,
  size = "md",
  className,
}: ActionIconButtonsProps) {
  const sizeClasses = {
    sm: "h-8 w-8 text-3xl",
    md: "h-9 w-9 text-4xl",
    lg: "h-10 w-10 text-5xl",
  };

  const buttonClass = `inline-flex items-center justify-center rounded hover:bg-gray-100 transition-colors ${sizeClasses[size]}`;

  return (
    <div className={className ?? "flex gap-2"}>
      {viewHref ? (
        <a
          href={viewHref}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass}
          title="View"
          aria-label="View"
        >
          <EyeIcon />
        </a>
      ) : onView ? (
        <button
          type="button"
          onClick={onView}
          className={buttonClass}
          title="View"
          aria-label="View"
        >
          <EyeIcon />
        </button>
      ) : null}

      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className={buttonClass}
          title="Edit"
          aria-label="Edit"
        >
          <EditIcon />
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          className={buttonClass}
          title="Delete"
          aria-label="Delete"
        >
          <DeleteIcon />
        </button>
      )}
    </div>
  );
}

function EyeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 text-blue-600"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 text-amber-600"
      aria-hidden="true"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 text-red-600"
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}
