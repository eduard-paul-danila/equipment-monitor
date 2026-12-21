import "server-only"; // importing this from a Client Component is a build error
import type { Equipment } from "./types";

const API_URL = process.env.API_URL ?? "http://localhost:3100/api";
// Server-only secret: Server Actions send it, the browser never sees it.
const API_KEY = process.env.API_KEY ?? "dev-key";

/** SSR: `no-store` means fresh data on every request. */
export async function listEquipment(search?: string): Promise<Equipment[]> {
  const query = search ? `?${new URLSearchParams({ search })}` : "";
  const res = await fetch(`${API_URL}/equipment${query}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`API answered ${res.status}`);
  return res.json();
}

/** Returns null for an unknown or malformed id, so the page can call notFound(). */
export async function getEquipment(id: string): Promise<Equipment | null> {
  const res = await fetch(`${API_URL}/equipment/${encodeURIComponent(id)}`, { cache: "no-store" });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`API answered ${res.status}`);
  return res.json();
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; errors: string[] };

async function write<T>(path: string, method: "POST" | "PATCH", body: unknown): Promise<ApiResult<T>> {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: { "content-type": "application/json", "x-api-key": API_KEY },
    body: JSON.stringify(body),
  });
  if (res.ok) return { ok: true, data: await res.json() };

  // Nest's ValidationPipe answers 400 with { message: string[] }.
  const payload = await res.json().catch(() => ({}));
  const message: unknown = payload.message;
  return { ok: false, errors: Array.isArray(message) ? message.map(String) : [String(message ?? `API answered ${res.status}`)] };
}

export function createEquipment(input: { name: string; line: string; maxTemperature: number }) {
  return write<Equipment>("/equipment", "POST", input);
}

export function updateStatus(id: string, status: string) {
  return write<Equipment>(`/equipment/${encodeURIComponent(id)}/status`, "PATCH", { status });
}
