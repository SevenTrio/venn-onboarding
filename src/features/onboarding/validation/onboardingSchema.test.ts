import { describe, expect, it } from "vitest";
import { translateOnboarding } from "@/test/i18n";
import { createOnboardingSchema } from "./onboardingSchema";

const onboardingSchema = createOnboardingSchema(translateOnboarding);

const profile = {
  firstName: "Ada",
  lastName: "Lovelace",
  phone: "+13062776103",
  corporationNumber: "001234567",
};

describe("onboarding schema", () => {
  it("trims names and preserves the E.164 phone and leading zeros", () => {
    expect(
      onboardingSchema.parse({
        ...profile,
        firstName: " Ada ",
        lastName: "  Lovelace ",
      }),
    ).toEqual(profile);
  });

  it.each(["firstName", "lastName"] as const)(
    "validates %s after trimming",
    (field) => {
      const schema = onboardingSchema.shape[field];
      const maxNameLength = 50;
      const longestValidName = "x".repeat(maxNameLength);
      expect(schema.safeParse("   ").success).toBe(false);
      expect(schema.safeParse("x".repeat(maxNameLength + 1)).success).toBe(
        false,
      );
      expect(schema.parse(` ${longestValidName} `)).toBe(longestValidName);
    },
  );

  it.each([
    "",
    "3062776103",
    "+443062776103",
    "+1 3062776103",
    "+1(306)2776103",
    "+1306-277-6103",
    "+13062776103x123",
    "+12133734253",
    "+10000000000",
    "+1306",
  ])("rejects phone input %j", (phone) => {
    expect(onboardingSchema.shape.phone.safeParse(phone).success).toBe(false);
  });

  it.each(["", "12345678", "1234567890"])(
    "rejects corporation number %j",
    (number) => {
      expect(
        onboardingSchema.shape.corporationNumber.safeParse(number).success,
      ).toBe(false);
    },
  );

  it("leaves nine-character alphanumeric values for the API to validate", () => {
    expect(onboardingSchema.shape.corporationNumber.parse("0AB234567")).toBe(
      "0AB234567",
    );
  });
});
