"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { Client, Invoice } from "@/lib/types";
import { ClientForm, ClientFormValues } from "@/components/clients/ClientForm";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate } from "@/lib/format";

export default function EditClientPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    api
      .get<{ data: Client }>(`/clients/${params.id}`)
      .then((res) => setClient(res.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "読み込みに失敗しました。"));
    api
      .get<{ data: Invoice[] }>(`/invoices?client_id=${params.id}`)
      .then((res) => setInvoices(res.data))
      .catch(() => {});
  }, [params.id]);

  async function handleSubmit(values: ClientFormValues) {
    const response = await api.put<{ data: Client }>(`/clients/${params.id}`, values);
    setClient(response.data);
  }

  async function handleDelete() {
    if (!confirm("このクライアントを削除しますか？関連する取引履歴は保持されます。")) return;
    setIsDeleting(true);
    try {
      await api.delete(`/clients/${params.id}`);
      router.push("/clients");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "削除に失敗しました。");
      setIsDeleting(false);
    }
  }

  if (error && !client) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {client?.name ?? "読み込み中..."}
        </h1>
        {client && (
          <Button variant="danger" size="sm" onClick={handleDelete} disabled={isDeleting}>
            削除
          </Button>
        )}
      </div>

      {client && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <ClientForm client={client} onSubmit={handleSubmit} submitLabel="変更を保存" />
        </div>
      )}

      <div className="mt-10">
        <h2 className="mb-4 text-base font-bold text-slate-900">取引履歴</h2>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {invoices.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">取引履歴がありません。</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {invoices.map((invoice) => (
                <li key={invoice.id}>
                  <Link
                    href={`/invoices/${invoice.id}`}
                    className="flex items-center justify-between px-5 py-4 hover:bg-slate-50"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{invoice.number}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{formatDate(invoice.issue_date)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge invoice={invoice} />
                      <span className="text-sm font-medium text-slate-900">
                        ¥{invoice.total.toLocaleString("ja-JP")}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
