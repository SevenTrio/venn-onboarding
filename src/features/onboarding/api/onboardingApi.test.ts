import { beforeEach, describe, expect, it } from "vitest";
import { ApiMockDriver } from "@/test/drivers/ApiMockDriver";
import { onboardingSchema } from "../validation/onboardingSchema";
import { submitProfile, validateCorporationNumber } from "./onboardingApi";

let api: ApiMockDriver;
beforeEach(() => {
  api = new ApiMockDriver();
});

describe("validateCorporationNumber", () => {
  const number = "01/A?B#23";

  it("sends the exact input as one encoded path segment", async () => {
    api.given.validateCorporationNumber(number).success();
    await expect(validateCorporationNumber(number)).resolves.toEqual({
      valid: true,
      corporationNumber: number,
    });
    expect(api.get.corporationRequests()).toEqual([
      "https://fe-hometask-api.qa.vault.tryvault.com/corporation-number/01%2FA%3FB%2323",
    ]);
  });

  it.each([200, 400, 404])(
    "preserves the rejection message on HTTP %i",
    async (status) => {
      api.given
        .validateCorporationNumber(number)
        .failure({ message: "Invalid corporation number" }, status);
      await expect(validateCorporationNumber(number)).rejects.toMatchObject({
        kind: "validation",
        message: "Invalid corporation number",
      });
    },
  );

  it.each([
    ["invalid JSON", () => new Response("{")],
    ["incomplete rejection", () => Response.json({ valid: false })],
    ["missing number", () => Response.json({ valid: true })],
    [
      "mismatched number",
      () => Response.json({ valid: true, corporationNumber: "123456789" }),
    ],
    [
      "unsuccessful status",
      () =>
        Response.json(
          { valid: true, corporationNumber: number },
          { status: 500 },
        ),
    ],
  ] as const)("treats %s as a system error", async (_, response) => {
    api.given.validateCorporationNumber(number).respondWith(response);
    await expect(validateCorporationNumber(number)).rejects.toMatchObject({
      kind: "unexpected",
    });
  });

  it("reports a network failure separately", async () => {
    api.given.validateCorporationNumber(number).networkError();
    await expect(validateCorporationNumber(number)).rejects.toMatchObject({
      kind: "network",
    });
  });

  it("treats a timed-out request as retryable", async () => {
    api.given.validateCorporationNumber(number).success();
    const timeout = AbortSignal.abort(
      new DOMException("Timed out", "TimeoutError"),
    );
    await expect(
      validateCorporationNumber(number, timeout),
    ).rejects.toMatchObject({ kind: "network" });
  });

  it("preserves caller cancellation", async () => {
    api.given.validateCorporationNumber(number).success();
    await expect(
      validateCorporationNumber(number, AbortSignal.abort()),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});

describe("submitProfile", () => {
  const profile = onboardingSchema.parse({
    firstName: "Ada",
    lastName: "Lovelace",
    phone: "+13062776103",
    corporationNumber: "001234567",
  });

  it("posts the validated profile and accepts an empty HTTP 200", async () => {
    api.given.submitProfile().success();
    await expect(submitProfile(profile)).resolves.toBeUndefined();
    expect(api.get.submittedProfiles()).toEqual([profile]);
  });

  it("preserves the HTTP 400 validation message", async () => {
    api.given.submitProfile().failure({ message: "Invalid phone number" });
    await expect(submitProfile(profile)).rejects.toMatchObject({
      kind: "validation",
      message: "Invalid phone number",
    });
  });

  it.each([
    ["empty error body", () => new Response(null, { status: 400 })],
    ["blank message", () => Response.json({ message: " " }, { status: 400 })],
    [
      "server failure",
      () => Response.json({ message: "Internal error" }, { status: 500 }),
    ],
    ["unexpected success status", () => new Response(null, { status: 204 })],
  ] as const)("reports %s as an unexpected response", async (_, response) => {
    api.given.submitProfile().respondWith(response);
    await expect(submitProfile(profile)).rejects.toMatchObject({
      kind: "unexpected",
    });
  });

  it("reports a network failure separately", async () => {
    api.given.submitProfile().networkError();
    await expect(submitProfile(profile)).rejects.toMatchObject({
      kind: "network",
    });
  });
});
