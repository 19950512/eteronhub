const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly errorCode?: string,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  token?: string;
  body?: unknown;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { token, body, headers, ...rest } = options;

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  return parseResponse<T>(response);
}

// why: envio de arquivo vai como multipart — o navegador monta o Content-Type
// com o boundary; definir "application/json" aqui quebraria o upload.
export async function apiUpload<T>(
  path: string,
  form: FormData,
  token: string,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  return parseResponse<T>(response);
}

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type");
  const isJson = contentType?.includes("application/json");
  const payload = isJson ? await response.json() : undefined;

  if (!response.ok) {
    const message =
      (payload &&
        typeof payload === "object" &&
        "message" in payload &&
        String(payload.message)) ||
      response.statusText;
    const errorCode =
      payload && typeof payload === "object" && "error" in payload
        ? String(payload.error)
        : undefined;
    throw new ApiRequestError(
      friendlyMessage(response.status, message),
      response.status,
      errorCode,
    );
  }

  return payload as T;
}

function friendlyMessage(status: number, message: string): string {
  if (status === 413) return "Arquivo grande demais. Envie fotos de até 10 MB.";
  if (status === 502 || status === 504)
    return "O servidor não respondeu. Aguarde um instante e tente de novo.";
  if (status === 429)
    return "Muitas tentativas seguidas. Aguarde um minuto e tente de novo.";
  return message;
}
