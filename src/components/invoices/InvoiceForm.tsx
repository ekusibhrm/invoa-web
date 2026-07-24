"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Client, Invoice, InvoiceItem, InvoiceStatus, InvoiceType } from "@/lib/types";
import { InputField, SelectField, TextareaField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/format";

interface InvoiceFormValues {
  client_id: string;
  type: InvoiceType;
  status: InvoiceStatus;
  subject: string;
  issue_date: string;
  due_date: string;
  tax_rate: string;
  notes: string;
  items: InvoiceItem[];
}

function emptyItem(): InvoiceItem {
  return { name: "", unit: "", quantity: 1, unit_price: 0 };
}

function toFormValues(invoice?: Invoice): InvoiceFormValues {
  if (!invoice) {
    return {
      client_id: "",
      type: "estimate",
      status: "draft",
      subject: "",
      issue_date: new Date().toISOString().slice(0, 10),
      due_date: "",
      tax_rate: "10",
      notes: "",
      items: [emptyItem()],
    };
  }
  return {
    client_id: String(invoice.client.id),
    type: invoice.type,
    status: invoice.status,
    subject: invoice.subject ?? "",
    issue_date: invoice.issue_date,
    due_date: invoice.due_date ?? "",
    tax_rate: String(invoice.tax_rate),
    notes: invoice.notes ?? "",
    items: invoice.items.map((item) => ({ ...item })),
  };
}

const typeOptions: { value: InvoiceType; label: string }[] = [
  { value: "estimate", label: "見積書" },
  { value: "invoice", label: "請求書" },
];

const statusOptions: { value: InvoiceStatus; label: string }[] = [
  { value: "draft", label: "下書き" },
  { value: "sent", label: "送付済み" },
  { value: "paid", label: "成立・入金済み" },
  { value: "void", label: "失効・取消" },
];

interface InvoiceFormProps {
  invoice?: Invoice;
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitLabel: string;
}

export function InvoiceForm({ invoice, onSubmit, submitLabel }: InvoiceFormProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [values, setValues] = useState<InvoiceFormValues>(toFormValues(invoice));
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    api.get<{ data: Client[] }>("/clients").then((res) => setClients(res.data));
  }, []);

  function update<K extends keyof InvoiceFormValues>(key: K, value: InvoiceFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function updateItem(index: number, patch: Partial<InvoiceItem>) {
    setValues((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  }

  function addItem() {
    setValues((prev) => ({ ...prev, items: [...prev.items, emptyItem()] }));
  }

  function removeItem(index: number) {
    setValues((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));
  }

  /**
   * 明細と税率から小計・消費税額・合計をその場で計算する。
   * サーバー側（Invoice::recalculateTotals）と同じ計算式を
   * クライアントでも再現し、保存前にリアルタイムで金額を表示する。
   */
  const totals = useMemo(() => {
    const subtotal = values.items.reduce(
      (sum, item) => sum + Number(item.quantity || 0) * Number(item.unit_price || 0),
      0,
    );
    const taxRate = Number(values.tax_rate || 0);
    const taxAmount = Math.round(subtotal * (taxRate / 100));
    return { subtotal, taxAmount, total: subtotal + taxAmount };
  }, [values.items, values.tax_rate]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setErrors({});
    setIsSubmitting(true);
    try {
      await onSubmit({
        client_id: Number(values.client_id),
        type: values.type,
        status: values.status,
        subject: values.subject || null,
        issue_date: values.issue_date,
        due_date: values.due_date || null,
        tax_rate: Number(values.tax_rate),
        notes: values.notes || null,
        items: values.items.map((item) => ({
          name: item.name,
          unit: item.unit || null,
          quantity: Number(item.quantity),
          unit_price: Number(item.unit_price),
        })),
      });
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
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <SelectField
          label="クライアント"
          id="client_id"
          required
          value={values.client_id}
          onChange={(e) => update("client_id", e.target.value)}
          error={errors.client_id?.[0]}
        >
          <option value="" disabled>
            選択してください
          </option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))}
        </SelectField>

        <SelectField
          label="種別"
          id="type"
          value={values.type}
          onChange={(e) => update("type", e.target.value as InvoiceType)}
          error={errors.type?.[0]}
        >
          {typeOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <SelectField
          label="ステータス"
          id="status"
          value={values.status}
          onChange={(e) => update("status", e.target.value as InvoiceStatus)}
          error={errors.status?.[0]}
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </SelectField>
        <InputField
          label="件名"
          id="subject"
          value={values.subject}
          onChange={(e) => update("subject", e.target.value)}
          error={errors.subject?.[0]}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <InputField
          label="発行日"
          id="issue_date"
          type="date"
          required
          value={values.issue_date}
          onChange={(e) => update("issue_date", e.target.value)}
          error={errors.issue_date?.[0]}
        />
        <InputField
          label="支払期限"
          id="due_date"
          type="date"
          value={values.due_date}
          onChange={(e) => update("due_date", e.target.value)}
          error={errors.due_date?.[0]}
        />
        <InputField
          label="消費税率（%）"
          id="tax_rate"
          type="number"
          step="0.01"
          min={0}
          max={100}
          required
          value={values.tax_rate}
          onChange={(e) => update("tax_rate", e.target.value)}
          error={errors.tax_rate?.[0]}
        />
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">明細</h3>
          <Button type="button" variant="secondary" size="sm" onClick={addItem}>
            + 明細を追加
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          {values.items.map((item, index) => (
            <div
              key={index}
              className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_80px_90px_120px_auto] sm:items-end"
            >
              <InputField
                label="品目"
                id={`item-name-${index}`}
                required
                value={item.name}
                onChange={(e) => updateItem(index, { name: e.target.value })}
                error={errors[`items.${index}.name`]?.[0]}
              />
              <InputField
                label="単位"
                id={`item-unit-${index}`}
                value={item.unit ?? ""}
                onChange={(e) => updateItem(index, { unit: e.target.value })}
              />
              <InputField
                label="数量"
                id={`item-quantity-${index}`}
                type="number"
                step="0.01"
                min={0.01}
                required
                value={item.quantity}
                onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
              />
              <InputField
                label="単価"
                id={`item-price-${index}`}
                type="number"
                min={0}
                required
                value={item.unit_price}
                onChange={(e) => updateItem(index, { unit_price: Number(e.target.value) })}
              />
              <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end sm:gap-1">
                <span className="text-sm font-medium text-slate-700">
                  {formatCurrency(Number(item.quantity || 0) * Number(item.unit_price || 0))}
                </span>
                {values.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="text-xs font-medium text-red-500 hover:text-red-700"
                  >
                    削除
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        {errors.items && <p className="mt-2 text-xs text-red-600">{errors.items[0]}</p>}
      </div>

      <div className="ml-auto w-full max-w-xs rounded-xl bg-slate-50 p-4 text-sm">
        <div className="flex justify-between py-1 text-slate-500">
          <span>小計</span>
          <span>{formatCurrency(totals.subtotal)}</span>
        </div>
        <div className="flex justify-between py-1 text-slate-500">
          <span>消費税</span>
          <span>{formatCurrency(totals.taxAmount)}</span>
        </div>
        <div className="mt-1 flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
          <span>合計</span>
          <span>{formatCurrency(totals.total)}</span>
        </div>
      </div>

      <TextareaField
        label="備考"
        id="notes"
        rows={3}
        value={values.notes}
        onChange={(e) => update("notes", e.target.value)}
        error={errors.notes?.[0]}
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={isSubmitting} className="self-start px-6">
        {isSubmitting ? "保存中..." : submitLabel}
      </Button>
    </form>
  );
}
