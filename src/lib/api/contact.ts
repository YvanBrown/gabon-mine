import { ApiError, apiRequest } from "./client";

export interface ContactSubmissionPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactSubmissionResult {
  requestId: string | null;
  status: string;
}

const DEFAULT_CONTACT_ENDPOINT = "/contact/submit";
const CONTACT_ENDPOINT = import.meta.env.VITE_API_CONTACT_ENDPOINT || DEFAULT_CONTACT_ENDPOINT;

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

const pickFirstString = (record: Record<string, unknown>, keys: string[]): string | null => {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return null;
};

const normalizeContactResponse = (payload: unknown): ContactSubmissionResult => {
  const data = asRecord(payload);
  const requestId = pickFirstString(data, ["request_id", "requestId", "id", "ticket_id"]);
  const status = pickFirstString(data, ["status", "state"]) || "submitted";

  return {
    requestId,
    status,
  };
};

const getApiErrorBodyMessage = (error: ApiError): string | null => {
  if (!error.body) return null;

  try {
    const body = JSON.parse(error.body) as unknown;
    const bodyRecord = asRecord(body);

    const directMessage =
      pickFirstString(bodyRecord, ["message", "detail", "error"]) ||
      pickFirstString(asRecord(bodyRecord.data), ["message", "detail", "error"]);
    if (directMessage) return directMessage;

    const errorsRecord = asRecord(bodyRecord.errors);
    for (const value of Object.values(errorsRecord)) {
      if (typeof value === "string" && value.trim()) {
        return value.trim();
      }
      if (Array.isArray(value)) {
        const first = value.find((entry) => typeof entry === "string" && entry.trim()) as
          | string
          | undefined;
        if (first) return first.trim();
      }
    }
  } catch {
    if (error.body.trim()) return error.body.trim();
  }

  return null;
};

export const getContactSubmissionErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    const backendMessage = getApiErrorBodyMessage(error);
    if (backendMessage) return backendMessage;

    if (error.status === 404) {
      return "Le service de contact n'est pas encore configure sur le backend.";
    }
    if (error.status === 429) {
      return "Trop de tentatives. Merci de patienter avant de renvoyer votre message.";
    }
    if (error.status >= 500) {
      return "Le service est temporairement indisponible. Merci de reessayer plus tard.";
    }
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return "Impossible d'envoyer le message pour le moment.";
};

export const submitContactRequest = async (
  payload: ContactSubmissionPayload
): Promise<ContactSubmissionResult> => {
  const response = await apiRequest<unknown>(
    CONTACT_ENDPOINT,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    {
      includeAuth: false,
      skipAuthRefresh: true,
    }
  );

  return normalizeContactResponse(response);
};
