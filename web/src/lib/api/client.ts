export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const resp = await fetch(path, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!resp.ok) {
    const msg = await resp.text().catch(() => resp.statusText);
    throw new Error(`API ${resp.status}: ${msg}`);
  }
  return resp.json() as Promise<T>;
}

export function serverApiBase(): string {
  return process.env.BACKEND_ORIGIN || "http://127.0.0.1:8099";
}
