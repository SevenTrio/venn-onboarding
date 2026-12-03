import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { StatusMessage } from "./StatusMessage";
import { StatusMessageDriver } from "./StatusMessageDriver";

it("exposes an informational message as a status update", () => {
  const driver = new StatusMessageDriver("submission-status");
  render(
    <StatusMessage testId="submission-status" variant="info">
      Submitting profile.
    </StatusMessage>,
  );
  expect(driver.get.message()).toHaveRole("status");
  expect(driver.get.message()).toHaveTextContent("Submitting profile.");
});

it("exposes an error message as an alert", () => {
  const driver = new StatusMessageDriver("submission-status");
  render(
    <StatusMessage testId="submission-status" variant="error">
      Please try again.
    </StatusMessage>,
  );
  expect(driver.get.message()).toHaveRole("alert");
  expect(driver.get.message()).toHaveTextContent("Please try again.");
});

it("exposes a success message as a status update", () => {
  const driver = new StatusMessageDriver("submission-status");
  render(
    <StatusMessage testId="submission-status" variant="success">
      Profile submitted.
    </StatusMessage>,
  );
  expect(driver.get.message()).toHaveRole("status");
  expect(driver.get.message()).toHaveTextContent("Profile submitted.");
});
