"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Invoice } from "@/lib/types";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";

export default function NewInvoicePage() {
  const router = useRouter();

  async function handleSubmit(payload: Record<string, unknown>) {
    const response = await api.post<{ data: Invoice }>("/invoices", payload);
    router.push(`/invoices/${response.data.id}`);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-8 text-2xl font-bold tracking-tight text-slate-900">見積書・請求書を作成</h1>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <InvoiceForm onSubmit={handleSubmit} submitLabel="作成する" />
      </div>
    </div>
  );
}
