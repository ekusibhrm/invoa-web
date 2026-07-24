"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import type { Client } from "@/lib/types";
import { LinkButton } from "@/components/ui/Button";

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[] | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const path = query ? `/clients?q=${encodeURIComponent(query)}` : "/clients";
      api
        .get<{ data: Client[] }>(path)
        .then((res) => setClients(res.data))
        .catch((err) => setError(err instanceof ApiError ? err.message : "読み込みに失敗しました。"));
    }, 250);
    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">クライアント</h1>
          <p className="mt-1 text-sm text-slate-500">取引先の情報を管理します。</p>
        </div>
        <LinkButton href="/clients/new">クライアントを追加</LinkButton>
      </div>

      <input
        type="search"
        placeholder="名前で検索..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="mb-4 w-full max-w-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
      />

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {!clients ? (
          <div className="p-8 text-center text-sm text-slate-400">読み込み中...</div>
        ) : clients.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">クライアントが見つかりません。</div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {clients.map((client) => (
              <li key={client.id}>
                <Link
                  href={`/clients/${client.id}`}
                  className="flex items-center justify-between px-5 py-4 hover:bg-slate-50"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">{client.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {client.contact_name || client.email || "連絡先未登録"}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400">{client.invoices_count ?? 0}件の取引</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
