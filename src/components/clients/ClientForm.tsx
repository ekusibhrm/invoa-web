"use client";

import { FormEvent, useState } from "react";
import { InputField, TextareaField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { ApiError } from "@/lib/api";
import type { Client } from "@/lib/types";

export interface ClientFormValues {
  name: string;
  contact_name: string;
  postal_code: string;
  address: string;
  email: string;
  phone: string;
  notes: string;
}

function toFormValues(client?: Client): ClientFormValues {
  return {
    name: client?.name ?? "",
    contact_name: client?.contact_name ?? "",
    postal_code: client?.postal_code ?? "",
    address: client?.address ?? "",
    email: client?.email ?? "",
    phone: client?.phone ?? "",
    notes: client?.notes ?? "",
  };
}

interface ClientFormProps {
  client?: Client;
  onSubmit: (values: ClientFormValues) => Promise<void>;
  submitLabel: string;
}

export function ClientForm({ client, onSubmit, submitLabel }: ClientFormProps) {
  const [values, setValues] = useState<ClientFormValues>(toFormValues(client));
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function update<K extends keyof ClientFormValues>(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setErrors({});
    setIsSubmitting(true);
    try {
      await onSubmit(values);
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
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <InputField
        label="クライアント名"
        id="name"
        required
        value={values.name}
        onChange={(e) => update("name", e.target.value)}
        error={errors.name?.[0]}
      />
      <InputField
        label="ご担当者名"
        id="contact_name"
        value={values.contact_name}
        onChange={(e) => update("contact_name", e.target.value)}
        error={errors.contact_name?.[0]}
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <InputField
          label="郵便番号"
          id="postal_code"
          placeholder="150-0001"
          value={values.postal_code}
          onChange={(e) => update("postal_code", e.target.value)}
          error={errors.postal_code?.[0]}
        />
        <InputField
          label="電話番号"
          id="phone"
          value={values.phone}
          onChange={(e) => update("phone", e.target.value)}
          error={errors.phone?.[0]}
        />
      </div>
      <InputField
        label="住所"
        id="address"
        value={values.address}
        onChange={(e) => update("address", e.target.value)}
        error={errors.address?.[0]}
      />
      <InputField
        label="メールアドレス"
        id="email"
        type="email"
        value={values.email}
        onChange={(e) => update("email", e.target.value)}
        error={errors.email?.[0]}
      />
      <TextareaField
        label="メモ"
        id="notes"
        rows={3}
        value={values.notes}
        onChange={(e) => update("notes", e.target.value)}
        error={errors.notes?.[0]}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" disabled={isSubmitting} className="self-start">
        {isSubmitting ? "保存中..." : submitLabel}
      </Button>
    </form>
  );
}
