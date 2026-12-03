import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { StatusMessage } from "./StatusMessage";
import { StatusMessageDriver } from "./StatusMessageDriver";

const infoMessage = "Submitting profile.";
const errorMessage = "Please try again.";
const successMessage = "Profile submitted.";

it("exposes an informational message as a status update", () => {
  const driver = new StatusMessageDriver("submission-status");
  render(
    <StatusMessage testId="submission-status" variant="info">
      {infoMessage}
    </StatusMessage>,
  );
  expect(driver.get.message()).toHaveRole("status");
  expect(driver.get.message()).toHaveTextContent(infoMessage);
});

it("exposes an error message as an alert", () => {
  const driver = new StatusMessageDriver("submission-status");
  render(
    <StatusMessage testId="submission-status" variant="error">
      {errorMessage}
    </StatusMessage>,
  );
  expect(driver.get.message()).toHaveRole("alert");
  expect(driver.get.message()).toHaveTextContent(errorMessage);
});

it("exposes a success message as a status update", () => {
  const driver = new StatusMessageDriver("submission-status");
  render(
    <StatusMessage testId="submission-status" variant="success">
      {successMessage}
    </StatusMessage>,
  );
  expect(driver.get.message()).toHaveRole("status");
  expect(driver.get.message()).toHaveTextContent(successMessage);
});
