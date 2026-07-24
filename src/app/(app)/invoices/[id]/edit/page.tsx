"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { Invoice } from "@/lib/types";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";

export default function EditInvoicePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<{ data: Invoice }>(`/invoices/${params.id}`)
      .then((res) => setInvoice(res.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "読み込みに失敗しました。"));
  }, [params.id]);

  async function handleSubmit(payload: Record<string, unknown>) {
    await api.put<{ data: Invoice }>(`/invoices/${params.id}`, payload);
    router.push(`/invoices/${params.id}`);
  }

  if (error && !invoice) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-8 text-2xl font-bold tracking-tight text-slate-900">見積書・請求書を編集</h1>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        {invoice ? (
          <InvoiceForm invoice={invoice} onSubmit={handleSubmit} submitLabel="変更を保存" />
        ) : (
          <p className="text-sm text-slate-400">読み込み中...</p>
        )}
      </div>
    </div>
  );
}
