"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Client } from "@/lib/types";
import { ClientForm, ClientFormValues } from "@/components/clients/ClientForm";

export default function NewClientPage() {
  const router = useRouter();

  async function handleSubmit(values: ClientFormValues) {
    const response = await api.post<{ data: Client }>("/clients", values);
    router.push(`/clients/${response.data.id}`);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-8 text-2xl font-bold tracking-tight text-slate-900">クライアントを追加</h1>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <ClientForm onSubmit={handleSubmit} submitLabel="作成する" />
      </div>
    </div>
  );
}
