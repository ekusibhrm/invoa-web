const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8180/api";

const TOKEN_KEY = "invoa_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}

/**
 * APIからのエラーレスポンスを表す例外。
 *
 * Laravelのバリデーションエラー形式（`{ message, errors }`）をそのまま
 * 保持し、フォーム側でフィールドごとのエラー表示に使えるようにしている。
 */
export class ApiError extends Error {
  status: number;
  errors: Record<string, string[]>;

  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }

  firstError(): string | null {
    const values = Object.values(this.errors);
    return values.length > 0 ? values[0][0] : null;
  }
}

/**
 * invoa-apiへの共通fetchラッパー。
 *
 * Bearerトークンの付与、JSONのシリアライズ/デシリアライズ、
 * エラーレスポンスの{@link ApiError}への変換をここに集約している。
 */
async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) ?? {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.message ?? "リクエストに失敗しました。",
      data?.errors ?? {},
    );
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: "GET" }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PUT", body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};

/**
 * 見積書・請求書PDFを取得し、ブラウザのダウンロードとして保存する。
 *
 * 認証が必要なエンドポイントのため単純な`<a href>`では取得できず、
 * fetchでBlobとして取得してからObject URL経由でダウンロードさせている。
 */
export async function downloadInvoicePdf(invoiceId: number, filename: string): Promise<void> {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}/invoices/${invoiceId}/pdf`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) {
    throw new ApiError(response.status, "PDFの生成に失敗しました。");
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
