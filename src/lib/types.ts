export type InvoiceType = "estimate" | "invoice";
export type InvoiceStatus = "draft" | "sent" | "paid" | "void";

export interface User {
  id: number;
  name: string;
  email: string;
  company_name: string | null;
  postal_code: string | null;
  address: string | null;
  phone: string | null;
  bank_name: string | null;
  bank_branch: string | null;
  bank_account_type: string | null;
  bank_account_number: string | null;
  bank_account_holder: string | null;
}

export interface Client {
  id: number;
  name: string;
  contact_name: string | null;
  postal_code: string | null;
  address: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;
  invoices_count?: number;
  created_at: string;
  updated_at: string;
}

export interface InvoiceItem {
  id?: number;
  name: string;
  unit: string | null;
  quantity: number;
  unit_price: number;
  amount?: number;
  sort_order?: number;
}

export interface Invoice {
  id: number;
  number: string;
  type: InvoiceType;
  type_label: string;
  status: InvoiceStatus;
  status_label: string;
  status_color: string;
  subject: string | null;
  issue_date: string;
  due_date: string | null;
  tax_rate: number;
  subtotal: number;
  tax_amount: number;
  total: number;
  notes: string | null;
  client: Client;
  items: InvoiceItem[];
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  paid_total: number;
  outstanding_total: number;
  draft_count: number;
  client_count: number;
}

export interface DashboardResponse {
  stats: DashboardStats;
  recent_invoices: Invoice[];
}
