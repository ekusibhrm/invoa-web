"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/Field";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    company_name: "",
    password: "",
    password_confirmation: "",
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setErrors({});
    setIsSubmitting(true);
    try {
      await register(form);
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.errors);
        setError(err.message);
      } else {
        setError("登録に失敗しました。");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-900 text-sm font-bold text-white">
              IV
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">INVOA</span>
          </Link>
          <p className="text-sm text-slate-500">無料でアカウントを作成</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <InputField
            label="お名前"
            id="name"
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            error={errors.name?.[0]}
          />
          <InputField
            label="屋号・会社名（任意）"
            id="company_name"
            value={form.company_name}
            onChange={(e) => update("company_name", e.target.value)}
            error={errors.company_name?.[0]}
          />
          <InputField
            label="メールアドレス"
            id="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            error={errors.email?.[0]}
          />
          <InputField
            label="パスワード"
            id="password"
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            error={errors.password?.[0]}
          />
          <InputField
            label="パスワード（確認）"
            id="password_confirmation"
            type="password"
            required
            value={form.password_confirmation}
            onChange={(e) => update("password_confirmation", e.target.value)}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "登録中..." : "アカウントを作成"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          すでにアカウントをお持ちですか？{" "}
          <Link href="/login" className="font-medium text-slate-900 hover:underline">
            ログイン
          </Link>
        </p>
      </div>
    </div>
  );
}
