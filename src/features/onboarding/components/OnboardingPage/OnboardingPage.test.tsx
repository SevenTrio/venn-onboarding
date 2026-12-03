import { waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { OnboardingPageDriver } from "./OnboardingPageDriver";

it("renders the current step and names the form from its heading", () => {
  const driver = new OnboardingPageDriver("onboarding");
  driver.given.pageRendered();

  expect(driver.get.heading()).toHaveRole("heading");
  expect(driver.get.heading()).toHaveAccessibleName("Onboarding Form");
  expect(driver.get.step()).toHaveTextContent("Step 1 of 5");
  expect(driver.get.form().get.form()).toHaveAccessibleName("Onboarding Form");
});

it("validates a nine-character corporation number on blur", async () => {
  const driver = new OnboardingPageDriver("onboarding");
  const corporationNumber = "01234ABCD";
  driver.given.apiMock.validateCorporationNumber(corporationNumber).success();
  driver.given.pageRendered();
  const form = driver.get.form();
  const field = form.get.corporationNumber();
  await field.input.when.entered(corporationNumber);
  expect(driver.get.apiMock.corporationRequests()).toHaveLength(0);

  await form.get.phone().input.when.clicked();
  await waitFor(() =>
    expect(field.get.statusMessage()).toHaveTextContent("Number verified."),
  );
  expect(field.get.statusMessage()).toHaveRole("status");
  expect(field.input.get.control()).toHaveAccessibleDescription(
    "Number verified.",
  );
  expect(driver.get.apiMock.corporationRequests()).toHaveLength(1);
});

it("submits a valid profile and announces success on the onboarding page", async () => {
  const driver = new OnboardingPageDriver("onboarding");
  const profile = {
    firstName: "Ada",
    lastName: "Lovelace",
    phone: "+13062776103",
    corporationNumber: "01234ABCD",
  };
  driver.given.apiMock
    .validateCorporationNumber(profile.corporationNumber)
    .success();
  driver.given.apiMock.submitProfile().success();
  driver.given.pageRendered();

  const form = driver.get.form();
  await form.when.filled(profile);
  await form.get.submit().when.clicked();

  const result = form.get.result();
  await waitFor(() =>
    expect(result.get.message()).toHaveTextContent(
      "Profile submitted successfully.",
    ),
  );
  expect(result.get.message()).toHaveRole("status");
  expect(driver.get.apiMock.corporationRequests()).toHaveLength(1);
  expect(driver.get.apiMock.submittedProfiles()).toEqual([profile]);
});
