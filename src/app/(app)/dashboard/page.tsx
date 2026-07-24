"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { DashboardResponse } from "@/lib/types";
import { CountUp } from "@/components/CountUp";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LinkButton } from "@/components/ui/Button";
import { formatDate } from "@/lib/format";

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<DashboardResponse>("/dashboard")
      .then(setData)
      .catch((err) => setError(err instanceof ApiError ? err.message : "読み込みに失敗しました。"));
  }, []);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">ダッシュボード</h1>
          <p className="mt-1 text-sm text-slate-500">
            {user?.company_name || user?.name} さんの請求状況
          </p>
        </div>
        <LinkButton href="/invoices/new">新規作成</LinkButton>
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="入金済み" value={data?.stats.paid_total} prefix="¥" />
        <StatCard label="請求中" value={data?.stats.outstanding_total} prefix="¥" />
        <StatCard label="下書き" value={data?.stats.draft_count} suffix="件" />
        <StatCard label="クライアント数" value={data?.stats.client_count} suffix="件" />
      </div>

      <div className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">最近の見積書・請求書</h2>
          <Link href="/invoices" className="text-sm font-medium text-slate-500 hover:text-slate-900">
            すべて見る
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {!data ? (
            <div className="p-8 text-center text-sm text-slate-400">読み込み中...</div>
          ) : data.recent_invoices.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              まだ見積書・請求書がありません。
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">番号</th>
                  <th className="px-5 py-3 font-medium">クライアント</th>
                  <th className="px-5 py-3 font-medium">発行日</th>
                  <th className="px-5 py-3 font-medium">ステータス</th>
                  <th className="px-5 py-3 text-right font-medium">金額</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_invoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="cursor-pointer border-b border-slate-50 last:border-0 hover:bg-slate-50"
                  >
                    <td className="px-5 py-3">
                      <Link href={`/invoices/${invoice.id}`} className="font-medium text-slate-900">
                        {invoice.number}
                      </Link>
                    </td>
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
    </div>
  );
}

function StatCard({
  label,
  value,
  prefix,
  suffix,
}: {
  label: string;
  value?: number;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">
        {value === undefined ? (
          <span className="text-slate-300">-</span>
        ) : (
          <CountUp value={value} prefix={prefix} suffix={suffix} />
        )}
      </p>
    </div>
  );
}
