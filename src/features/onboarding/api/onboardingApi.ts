import { z } from "zod";
import type { ProfileDetails } from "../onboarding.types";

const baseUrl = "https://fe-hometask-api.qa.vault.tryvault.com";
const messageSchema = z.object({ message: z.string().trim().min(1) });
const corporationResponseSchema = z.discriminatedUnion("valid", [
  z.object({ valid: z.literal(true), corporationNumber: z.string() }),
  messageSchema.extend({ valid: z.literal(false) }),
]);

type CorporationResponse = z.infer<typeof corporationResponseSchema>;
type ErrorKind = "validation" | "network" | "unexpected";

export class OnboardingApiError extends Error {
  constructor(
    readonly kind: ErrorKind,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "OnboardingApiError";
  }
}

function unexpectedResponse(cause?: unknown) {
  return new OnboardingApiError(
    "unexpected",
    "Unexpected response. Please try again.",
    { cause },
  );
}

function networkError(cause: unknown) {
  return new OnboardingApiError(
    "network",
    "Unable to reach the service. Please try again.",
    { cause },
  );
}

function requestSignal(callerSignal?: AbortSignal) {
  const timeout = AbortSignal.timeout(15_000);
  return callerSignal ? AbortSignal.any([callerSignal, timeout]) : timeout;
}

function requestFailure(cause: unknown, signal: AbortSignal) {
  if (signal.aborted && signal.reason?.name !== "TimeoutError") {
    return signal.reason;
  }
  return networkError(cause);
}

async function request(
  url: string,
  options: RequestInit & { signal: AbortSignal },
) {
  try {
    return await fetch(url, options);
  } catch (cause) {
    throw requestFailure(cause, options.signal);
  }
}

async function readJson(
  response: Response,
  signal: AbortSignal,
): Promise<unknown> {
  try {
    return await response.json();
  } catch (cause) {
    if (cause instanceof SyntaxError) throw unexpectedResponse(cause);
    throw requestFailure(cause, signal);
  }
}

export async function validateCorporationNumber(
  number: string,
  callerSignal?: AbortSignal,
): Promise<Extract<CorporationResponse, { valid: true }>> {
  const signal = requestSignal(callerSignal);
  const response = await request(
    `${baseUrl}/corporation-number/${encodeURIComponent(number)}`,
    { signal },
  );
  const result = corporationResponseSchema.safeParse(
    await readJson(response, signal),
  );
  if (!result.success) throw unexpectedResponse(result.error);

  const data = result.data;
  if (!data.valid) {
    throw new OnboardingApiError("validation", data.message);
  }
  if (!response.ok || data.corporationNumber !== number) {
    throw unexpectedResponse();
  }
  return data;
}

export async function submitProfile(profile: ProfileDetails): Promise<void> {
  const signal = requestSignal();
  const response = await request(`${baseUrl}/profile-details`, {
    signal,
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
  if (response.status === 200) return;
  if (response.status === 400) {
    const result = messageSchema.safeParse(await readJson(response, signal));
    if (result.success)
      throw new OnboardingApiError("validation", result.data.message);
  }
  throw unexpectedResponse();
}
