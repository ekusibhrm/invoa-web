"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { api, ApiError } from "@/lib/api";
import type { User } from "@/lib/types";
import { InputField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

type FormState = Omit<User, "id" | "email">;

function toFormState(user: User | null): FormState {
  return {
    name: user?.name ?? "",
    company_name: user?.company_name ?? "",
    postal_code: user?.postal_code ?? "",
    address: user?.address ?? "",
    phone: user?.phone ?? "",
    bank_name: user?.bank_name ?? "",
    bank_branch: user?.bank_branch ?? "",
    bank_account_type: user?.bank_account_type ?? "",
    bank_account_number: user?.bank_account_number ?? "",
    bank_account_holder: user?.bank_account_holder ?? "",
  };
}

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [values, setValues] = useState<FormState>(toFormState(user));
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function update<K extends keyof FormState>(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setErrors({});
    setIsSubmitting(true);
    try {
      await api.put("/auth/profile", values);
      await refreshUser();
      setMessage("保存しました。");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.errors);
        setError(err.message);
      } else {
        setError("保存に失敗しました。");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold tracking-tight text-slate-900">事業者情報</h1>
      <p className="mb-8 text-sm text-slate-500">
        見積書・請求書PDFに記載される発行者情報を設定します。
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-bold text-slate-900">基本情報</h2>
          <div className="flex flex-col gap-5">
            <InputField
              label="お名前"
              id="name"
              required
              value={values.name}
              onChange={(e) => update("name", e.target.value)}
              error={errors.name?.[0]}
            />
            <InputField
              label="屋号・会社名"
              id="company_name"
              value={values.company_name ?? ""}
              onChange={(e) => update("company_name", e.target.value)}
              error={errors.company_name?.[0]}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <InputField
                label="郵便番号"
                id="postal_code"
                placeholder="150-0001"
                value={values.postal_code ?? ""}
                onChange={(e) => update("postal_code", e.target.value)}
                error={errors.postal_code?.[0]}
              />
              <InputField
                label="電話番号"
                id="phone"
                value={values.phone ?? ""}
                onChange={(e) => update("phone", e.target.value)}
                error={errors.phone?.[0]}
              />
            </div>
            <InputField
              label="住所"
              id="address"
              value={values.address ?? ""}
              onChange={(e) => update("address", e.target.value)}
              error={errors.address?.[0]}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-bold text-slate-900">振込先情報（請求書PDFに記載）</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <InputField
              label="銀行名"
              id="bank_name"
              value={values.bank_name ?? ""}
              onChange={(e) => update("bank_name", e.target.value)}
              error={errors.bank_name?.[0]}
            />
            <InputField
              label="支店名"
              id="bank_branch"
              value={values.bank_branch ?? ""}
              onChange={(e) => update("bank_branch", e.target.value)}
              error={errors.bank_branch?.[0]}
            />
            <InputField
              label="口座種別"
              id="bank_account_type"
              placeholder="普通"
              value={values.bank_account_type ?? ""}
              onChange={(e) => update("bank_account_type", e.target.value)}
              error={errors.bank_account_type?.[0]}
            />
            <InputField
              label="口座番号"
              id="bank_account_number"
              value={values.bank_account_number ?? ""}
              onChange={(e) => update("bank_account_number", e.target.value)}
              error={errors.bank_account_number?.[0]}
            />
            <InputField
              label="口座名義"
              id="bank_account_holder"
              value={values.bank_account_holder ?? ""}
              onChange={(e) => update("bank_account_holder", e.target.value)}
              error={errors.bank_account_holder?.[0]}
            />
          </div>
        </section>

        {message && <p className="text-sm text-emerald-600">{message}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" disabled={isSubmitting} className="self-start px-6">
          {isSubmitting ? "保存中..." : "変更を保存"}
        </Button>
      </form>
    </div>
  );
}
