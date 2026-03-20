"use client";

import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import { useToast } from "@/components/ui/ToastContext";

type Admin = {
  id: number;
  name: string;
  email: string;
  roleId: number;
  status: number;
  createdAt: string;
  updatedAt: string;
};

type Props = {
  open: boolean;
  mode: "add" | "edit";
  admin?: Admin | null;
  onClose: () => void;
  onSaved: (message: string) => void;
};

export default function AdminModal({ open, mode, admin, onClose, onSaved }: Props) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    roleId: 2,
    status: 1,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const toast = useToast();

  useEffect(() => {
    if (mode === "edit" && admin) {
      setFormData({
        name: admin.name,
        email: admin.email,
        password: "",
        roleId: admin.roleId,
        status: admin.status,
      });
    }
    if (mode === "add") {
      setFormData({ name: "", email: "", password: "", roleId: 2, status: 1 });
    }
  }, [mode, admin, open]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open && !isSaving) onClose();
    };
    if (open) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [open, isSaving, onClose]);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string, required: boolean) => {
    if (!password.trim()) return required ? "กรุณากรอกรหัสผ่าน" : null;
    if (password.length < 6) return "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
    return null;
  };

  const handleSave = async () => {
    setFormError("");

    if (!formData.name.trim()) {
      setFormError("กรุณากรอกชื่อ");
      return;
    }
    if (!formData.email.trim()) {
      setFormError("กรุณากรอกอีเมล");
      return;
    }
    if (!validateEmail(formData.email)) {
      setFormError("รูปแบบอีเมลไม่ถูกต้อง");
      return;
    }
    const pwErr = validatePassword(formData.password, mode === "add");
    if (pwErr) {
      setFormError(pwErr);
      return;
    }

    setIsSaving(true);
    try {
      if (mode === "add") {
        await api.post("/api/admins", {
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          roleId: Number(formData.roleId),
          status: Number(formData.status),
        });
        onSaved("เพิ่มผู้ใช้สำเร็จ");
      } else if (admin) {
        const payload: any = {
          name: formData.name.trim(),
          email: formData.email.trim(),
          roleId: Number(formData.roleId),
          status: Number(formData.status),
        };
        if (formData.password.trim()) payload.password = formData.password;
        await api.put(`/api/admins/${admin.id}`, payload);
        onSaved("แก้ไขผู้ใช้สำเร็จ");
      }
      onClose();
      // show toast via provider
      toast.show("success", mode === "add" ? "เพิ่มผู้ใช้สำเร็จ" : "แก้ไขผู้ใช้สำเร็จ");
    } catch (err: any) {
      setFormError(err?.response?.data?.message || "บันทึกข้อมูลไม่สำเร็จ");
      toast.show("error", err?.response?.data?.message || "บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setIsSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">{mode === "add" ? "Add Admin" : "Edit Admin"}</h2>
          <button onClick={() => !isSaving && onClose()} className="rounded p-1 text-gray-500 hover:bg-gray-100" type="button">
            ✕
          </button>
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
            <label className="mb-1 block text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              name="adminName"
              autoComplete="off"
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20"
              placeholder="Enter name"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="adminEmail"
              autoComplete="off"
              value={formData.email}
              onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
              className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20"
              placeholder="Enter email"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Password {mode === "edit" ? "(leave blank to keep current)" : ""}</label>
            <input
              type="password"
              name="adminPassword"
              autoComplete="new-password"
              value={formData.password}
              onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
              className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20"
              placeholder={mode === "add" ? "Enter password" : "Optional"}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Role</label>
              <select value={formData.roleId} onChange={(e) => setFormData((p) => ({ ...p, roleId: Number(e.target.value) }))} className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20">
                <option value={1}>Superadmin</option>
                <option value={2}>Admin</option>
                <option value={3}>User</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Status</label>
              <select value={formData.status} onChange={(e) => setFormData((p) => ({ ...p, status: Number(e.target.value) }))} className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20">
                <option value={1}>Active</option>
                <option value={0}>Inactive</option>
              </select>
            </div>
          </div>

          {formError && <p className="text-sm text-red-600">{formError}</p>}
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button type="button" onClick={() => !isSaving && onClose()} disabled={isSaving} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Cancel</button>
          <button type="submit" disabled={isSaving} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50">{isSaving ? "Saving..." : "Save"}</button>
        </div>
        </form>
      </div>
    </div>
  );
}
