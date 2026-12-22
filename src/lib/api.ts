export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type Problem = {
  title?: string;
  detail?: string;
};

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  if (response.status === 401) {
    throw new ApiError("Entre de novo para continuar.", 401);
  }

  if (!response.ok) {
    let message = "Não foi possível concluir a operação.";
    try {
      const problem = (await response.json()) as Problem;
      message = problem.detail || problem.title || message;
    } catch {
      message = "Não foi possível concluir a operação.";
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export function apiGet<T>(path: string) {
  return api<T>(path);
}

export function apiSend<T>(path: string, method: string, body?: unknown) {
  return api<T>(path, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
