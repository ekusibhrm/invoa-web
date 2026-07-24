"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api, ApiError, downloadInvoicePdf } from "@/lib/api";
import type { Invoice } from "@/lib/types";
import { Button, LinkButton } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/format";

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    api
      .get<{ data: Invoice }>(`/invoices/${params.id}`)
      .then((res) => setInvoice(res.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "読み込みに失敗しました。"));
  }, [params.id]);

  async function handleDownload() {
    if (!invoice) return;
    setIsDownloading(true);
    try {
      await downloadInvoicePdf(invoice.id, invoice.number);
    } catch {
      setError("PDFのダウンロードに失敗しました。");
    } finally {
      setIsDownloading(false);
    }
  }

  async function handleDelete() {
    if (!invoice || !confirm("この書類を削除しますか？")) return;
    setIsDeleting(true);
    try {
      await api.delete(`/invoices/${invoice.id}`);
      router.push("/invoices");
    } catch {
      setError("削除に失敗しました。");
      setIsDeleting(false);
    }
  }

  if (error && !invoice) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!invoice) {
    return <p className="text-sm text-slate-400">読み込み中...</p>;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{invoice.number}</h1>
            <StatusBadge invoice={invoice} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {invoice.type_label} · {invoice.client.name}
          </p>
        </div>
        <div className="flex gap-2">
          <LinkButton href={`/invoices/${invoice.id}/edit`} variant="secondary" size="sm">
            編集
          </LinkButton>
          <Button size="sm" onClick={handleDownload} disabled={isDownloading}>
            {isDownloading ? "生成中..." : "PDFダウンロード"}
          </Button>
          <Button variant="danger" size="sm" onClick={handleDelete} disabled={isDeleting}>
            削除
          </Button>
        </div>
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-6 border-b border-slate-100 pb-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-400">クライアント</p>
            <Link href={`/clients/${invoice.client.id}`} className="mt-1 block text-sm font-medium text-slate-900 hover:underline">
              {invoice.client.name}
            </Link>
            {invoice.subject && <p className="mt-2 text-sm text-slate-500">件名: {invoice.subject}</p>}
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-medium text-slate-400">発行日</p>
            <p className="mt-1 text-sm text-slate-900">{formatDate(invoice.issue_date)}</p>
            {invoice.due_date && (
              <>
                <p className="mt-2 text-xs font-medium text-slate-400">支払期限</p>
                <p className="mt-1 text-sm text-slate-900">{formatDate(invoice.due_date)}</p>
              </>
            )}
          </div>
        </div>

        <div className="py-6">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-400">
              <tr>
                <th className="pb-2 font-medium">品目</th>
                <th className="pb-2 text-right font-medium">数量</th>
                <th className="pb-2 font-medium">単位</th>
                <th className="pb-2 text-right font-medium">単価</th>
                <th className="pb-2 text-right font-medium">金額</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, index) => (
                <tr key={item.id ?? index} className="border-t border-slate-50">
                  <td className="py-2 text-slate-900">{item.name}</td>
                  <td className="py-2 text-right text-slate-500">{item.quantity}</td>
                  <td className="py-2 text-slate-500">{item.unit}</td>
                  <td className="py-2 text-right text-slate-500">{formatCurrency(item.unit_price)}</td>
                  <td className="py-2 text-right font-medium text-slate-900">
                    {formatCurrency(item.amount ?? 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ml-auto w-full max-w-xs border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between py-1 text-slate-500">
            <span>小計</span>
            <span>{formatCurrency(invoice.subtotal)}</span>
          </div>
          <div className="flex justify-between py-1 text-slate-500">
            <span>消費税（{invoice.tax_rate}%）</span>
            <span>{formatCurrency(invoice.tax_amount)}</span>
          </div>
          <div className="mt-1 flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
            <span>合計</span>
            <span>{formatCurrency(invoice.total)}</span>
          </div>
        </div>

        {invoice.notes && (
          <div className="mt-6 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">{invoice.notes}</div>
        )}
      </div>
    </div>
  );
}
