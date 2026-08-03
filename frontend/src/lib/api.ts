const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function handleResponse(res: Response) {
  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = await res.json();
      message = Array.isArray(body?.message)
        ? body.message.join(", ")
        : (body?.message ?? message);
    } catch {
      // response had no JSON body
    }
    throw new ApiError(message, res.status);
  }
  if (res.status === 204) return null;
  return res.json();
}

export function apiFetch(path: string, options: RequestInit = {}) {
  const isFormData = options.body instanceof FormData;
  return fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  }).then(handleResponse);
}

/** Resolves an event/organization image path to a renderable URL.
 * Seeded images live in this app's own /public/*; organizer-uploaded
 * banners are served by the backend at /uploads/* and need the backend
 * origin prefixed. */
export function resolveImageUrl(path?: string | null): string {
  if (!path) return "/logo.png";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/uploads/")) {
    return `${process.env.NEXT_PUBLIC_BACKEND_ORIGIN}${path}`;
  }
  return path;
}
