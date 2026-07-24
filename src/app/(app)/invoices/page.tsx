"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import type { Invoice, InvoiceStatus, InvoiceType } from "@/lib/types";
import { LinkButton } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate } from "@/lib/format";

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[] | null>(null);
  const [type, setType] = useState<InvoiceType | "">("");
  const [status, setStatus] = useState<InvoiceStatus | "">("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    if (status) params.set("status", status);
    const query = params.toString();

    api
      .get<{ data: Invoice[] }>(`/invoices${query ? `?${query}` : ""}`)
      .then((res) => setInvoices(res.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "読み込みに失敗しました。"));
  }, [type, status]);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">見積書・請求書</h1>
          <p className="mt-1 text-sm text-slate-500">発行済みの書類を一覧で確認できます。</p>
        </div>
        <LinkButton href="/invoices/new">新規作成</LinkButton>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <FilterButton label="すべて" active={type === ""} onClick={() => setType("")} />
        <FilterButton label="見積書" active={type === "estimate"} onClick={() => setType("estimate")} />
        <FilterButton label="請求書" active={type === "invoice"} onClick={() => setType("invoice")} />
        <span className="mx-1 w-px bg-slate-200" />
        <FilterButton label="下書き" active={status === "draft"} onClick={() => setStatus(status === "draft" ? "" : "draft")} />
        <FilterButton label="送付済み" active={status === "sent"} onClick={() => setStatus(status === "sent" ? "" : "sent")} />
        <FilterButton label="成立・入金済み" active={status === "paid"} onClick={() => setStatus(status === "paid" ? "" : "paid")} />
        <FilterButton label="失効・取消" active={status === "void"} onClick={() => setStatus(status === "void" ? "" : "void")} />
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {!invoices ? (
          <div className="p-8 text-center text-sm text-slate-400">読み込み中...</div>
        ) : invoices.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">該当する書類がありません。</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-xs text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">番号</th>
                <th className="px-5 py-3 font-medium">種別</th>
                <th className="px-5 py-3 font-medium">クライアント</th>
                <th className="px-5 py-3 font-medium">発行日</th>
                <th className="px-5 py-3 font-medium">ステータス</th>
                <th className="px-5 py-3 text-right font-medium">金額</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <Link href={`/invoices/${invoice.id}`} className="font-medium text-slate-900">
                      {invoice.number}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-slate-500">{invoice.type_label}</td>
                  <td className="px-5 py-3 text-slate-600">{invoice.client.name}</td>
                  <td className="px-5 py-3 text-slate-500">{formatDate(invoice.issue_date)}</td>
                  <td className="px-5 py-3">
                    <StatusBadge invoice={invoice} />
                  </td>
                  <td className="px-5 py-3 text-right font-medium text-slate-900">
                    ¥{invoice.total.toLocaleString("ja-JP")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function FilterButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
        active ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      }`}
    >
      {label}
    </button>
  );
}
