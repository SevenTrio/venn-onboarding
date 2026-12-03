import { expect, it } from "vitest";
import { OnboardingPageDriver } from "@/test/drivers/OnboardingPageDriver";

it("renders the onboarding page heading", () => {
  const driver = new OnboardingPageDriver();
  driver.given.pageRendered();

  expect(driver.get.heading()).toHaveAccessibleName("Onboarding Form");
});
