import { act, waitFor } from "@testing-library/react";
import { HttpResponse } from "msw";
import { expect, it } from "vitest";
import { ApiMockDriver } from "@/test/drivers/ApiMockDriver";
import { translateOnboarding as t, renderWithLocale } from "@/test/i18n";
import { OnboardingForm } from "./OnboardingForm";
import { OnboardingFormDriver } from "./OnboardingFormDriver";

const invalidCorporationMessage = "Invalid corporation number";
const newNumberRejectedMessage = "New number rejected";
const duplicateProfileMessage = "This profile already exists.";
const corporationNumber = "01234ABCD";
const validProfile = {
  firstName: "Ada",
  lastName: "Lovelace",
  phone: "+13062776103",
  corporationNumber,
};

function renderForm() {
  const api = new ApiMockDriver();
  const testId = "form";
  const headingId = `${testId}.heading`;
  const form = new OnboardingFormDriver(testId);
  renderWithLocale(
    <>
      <h1 id={headingId}>{t("title")}</h1>
      <OnboardingForm testId={testId} labelledBy={headingId} />
    </>,
  );
  return { api, form };
}

it("renders named controls and the appropriate autocomplete attributes", () => {
  const { form } = renderForm();
  const firstName = form.get.firstName().input.get.control();
  const lastName = form.get.lastName().input.get.control();
  const phone = form.get.phone().input.get.control();

  expect(firstName).toHaveAccessibleName(t("fields.firstName"));
  expect(firstName).toHaveAttribute("autocomplete", "given-name");
  expect(lastName).toHaveAccessibleName(t("fields.lastName"));
  expect(lastName).toHaveAttribute("autocomplete", "family-name");
  expect(phone).toHaveAccessibleName(t("fields.phone"));
  expect(phone).toHaveAttribute("autocomplete", "tel");
  expect(phone).toHaveAttribute("type", "tel");
  expect(form.get.corporationNumber().input.get.control()).toHaveAccessibleName(
    t("fields.corporationNumber"),
  );
  expect(form.get.submit().get.button()).toHaveAccessibleName(t("submit"));
});

it("reports every required field and focuses the first when submitting an empty form", async () => {
  const { api, form } = renderForm();
  await form.get.submit().when.clicked();

  for (const [field, message] of [
    [form.get.firstName(), t("validation.firstName.required")],
    [form.get.lastName(), t("validation.lastName.required")],
    [form.get.phone(), t("validation.phone.required")],
    [form.get.corporationNumber(), t("validation.corporationNumber.required")],
  ] as const) {
    expect(field.get.errorMessage()).toHaveRole("alert");
    expect(field.input.get.control()).toBeInvalid();
    expect(field.input.get.control()).toHaveAccessibleDescription(message);
  }
  expect(form.get.firstName().input.get.control()).toHaveFocus();
  expect(form.get.submit().get.button()).toBeEnabled();
  expect(api.get.submittedProfiles()).toHaveLength(0);
});

it.each(["firstName", "lastName"] as const)(
  "validates %s length on blur and clears the error after correction",
  async (name) => {
    const { form } = renderForm();
    const field = form.get[name]();
    const maxNameLength = 50;
    await field.input.when.entered("A".repeat(maxNameLength + 1));
    expect(field.get.errorMessage()).toBeNull();

    await form.when.tabbed();
    expect(field.get.errorMessage()).toHaveTextContent(
      t(`validation.${name}.tooLong`),
    );

    await field.input.when.cleared();
    await field.input.when.entered("Ada");
    await form.when.tabbed();
    expect(field.get.errorMessage()).toBeNull();
  },
);

it.each([
  ["3062776103", t("validation.phone.invalidFormat")],
  ["+1 (306) 277-6103", t("validation.phone.invalidFormat")],
  ["+12025550123", t("validation.phone.invalidCanadianNumber")],
])("rejects phone number %s on blur", async (value, message) => {
  const { form } = renderForm();
  const phone = form.get.phone();
  await phone.input.when.entered(value);
  expect(phone.get.errorMessage()).toBeNull();

  await form.when.tabbed();
  expect(phone.input.get.control()).toHaveAccessibleDescription(message);
});

it("accepts a Canadian phone number on blur", async () => {
  const { form } = renderForm();
  const phone = form.get.phone();
  await phone.input.when.entered(validProfile.phone);
  await form.when.tabbed();

  expect(phone.get.errorMessage()).toBeNull();
  expect(phone.input.get.control()).toBeValid();
});

it.each(["12345678", "1234567890"])(
  "rejects corporation number %s locally without a request",
  async (value) => {
    const { api, form } = renderForm();
    api.given.validateCorporationNumber(value).success();
    const field = form.get.corporationNumber();
    await field.input.when.entered(value);
    await form.when.tabbed();

    expect(field.get.errorMessage()).toHaveTextContent(
      t("validation.corporationNumber.invalidLength"),
    );
    expect(api.get.corporationRequests()).toHaveLength(0);
  },
);

it("shows an API rejection as an error associated with the corporation number", async () => {
  const { api, form } = renderForm();
  api.given
    .validateCorporationNumber(corporationNumber)
    .failure({ message: invalidCorporationMessage });
  const field = form.get.corporationNumber();
  await field.input.when.entered(corporationNumber);
  await form.when.tabbed();

  await waitFor(() => expect(field.get.errorMessage()).toHaveRole("alert"));
  expect(field.input.get.control()).toHaveAccessibleDescription(
    invalidCorporationMessage,
  );
  expect(field.input.get.control()).toBeInvalid();
});

it("announces a corporation validation network error and can retry the value", async () => {
  const { api, form } = renderForm();
  api.given.validateCorporationNumber(corporationNumber).networkError();
  const field = form.get.corporationNumber();
  await field.input.when.entered(corporationNumber);
  await form.when.tabbed();

  await waitFor(() =>
    expect(form.get.result().get.message()).toHaveRole("alert"),
  );
  expect(form.get.result().get.message()).toHaveTextContent(
    t("verification.unavailable"),
  );
  expect(field.input.get.control()).toBeValid();

  api.given.validateCorporationNumber(corporationNumber).success();
  await field.input.when.clicked();
  await form.when.tabbed();
  await waitFor(() =>
    expect(field.get.statusMessage()).toHaveTextContent(
      t("verification.verified"),
    ),
  );
});

it("clears verification immediately when the corporation number changes", async () => {
  const { api, form } = renderForm();
  api.given.validateCorporationNumber(corporationNumber).success();
  const field = form.get.corporationNumber();
  await field.input.when.entered(corporationNumber);
  await form.when.tabbed();
  await waitFor(() =>
    expect(field.get.statusMessage()).toHaveTextContent(
      t("verification.verified"),
    ),
  );

  await field.input.when.cleared();

  expect(field.get.statusMessage()).toBeNull();
});

it("ignores an older response after the corporation number changes", async () => {
  const { api, form } = renderForm();
  const olderResponse = Promise.withResolvers<Response>();
  const olderRequestFinished = Promise.withResolvers<void>();
  const newerNumber = "987654321";
  api.given
    .validateCorporationNumber(corporationNumber)
    .respondWith(async () => {
      const response = await olderResponse.promise;
      olderRequestFinished.resolve();
      return response;
    });
  api.given
    .validateCorporationNumber(newerNumber)
    .failure({ message: newNumberRejectedMessage });
  const field = form.get.corporationNumber();
  await field.input.when.entered(corporationNumber);
  await form.when.tabbed();
  await waitFor(() => expect(api.get.corporationRequests()).toHaveLength(1));

  await field.input.when.cleared();
  await field.input.when.entered(newerNumber);
  await form.when.tabbed();
  await waitFor(() =>
    expect(field.get.errorMessage()).toHaveTextContent(
      newNumberRejectedMessage,
    ),
  );
  await act(async () => {
    olderResponse.resolve(
      HttpResponse.json({ valid: true, corporationNumber }),
    );
    await olderRequestFinished.promise;
  });

  expect(field.get.statusMessage()).toBeNull();
  expect(field.input.get.control()).toHaveAccessibleDescription(
    newNumberRejectedMessage,
  );
});

it("validates on keyboard submission and sends the normalized profile", async () => {
  const { api, form } = renderForm();
  api.given.validateCorporationNumber(corporationNumber).success();
  api.given.submitProfile().success();
  await form.when.filled({
    ...validProfile,
    firstName: " Ada ",
    lastName: " Lovelace ",
  });
  expect(api.get.corporationRequests()).toHaveLength(0);

  await form.when.pressedEnter();

  await waitFor(() =>
    expect(form.get.result().get.message()).toHaveRole("status"),
  );
  expect(form.get.result().get.message()).toHaveTextContent(
    t("submission.success"),
  );
  expect(api.get.corporationRequests()).toHaveLength(1);
  expect(api.get.submittedProfiles()).toEqual([validProfile]);
});

it("focuses a rejected corporation number and skips the POST", async () => {
  const { api, form } = renderForm();
  api.given
    .validateCorporationNumber(corporationNumber)
    .failure({ message: invalidCorporationMessage });
  await form.when.filled(validProfile);
  await form.when.pressedEnter();

  const field = form.get.corporationNumber();
  await waitFor(() => expect(field.get.errorMessage()).toHaveRole("alert"));
  expect(field.input.get.control()).toHaveFocus();
  expect(api.get.submittedProfiles()).toHaveLength(0);
  expect(form.get.submit().get.button()).toBeEnabled();
});

it("reuses a verified corporation number when submitting", async () => {
  const { api, form } = renderForm();
  api.given.validateCorporationNumber(corporationNumber).success();
  api.given.submitProfile().success();
  await form.when.filled(validProfile);
  await form.when.tabbed();
  await waitFor(() =>
    expect(form.get.corporationNumber().get.statusMessage()).toHaveTextContent(
      t("verification.verified"),
    ),
  );

  await form.get.submit().when.clicked();

  await waitFor(() =>
    expect(form.get.result().get.message()).toHaveRole("status"),
  );
  expect(api.get.corporationRequests()).toHaveLength(1);
  expect(api.get.submittedProfiles()).toEqual([validProfile]);
});

it("shares pending blur validation and prevents duplicate submissions", async () => {
  const { api, form } = renderForm();
  const verification = Promise.withResolvers<Response>();
  const submission = Promise.withResolvers<Response>();
  api.given
    .validateCorporationNumber(corporationNumber)
    .respondWith(() => verification.promise);
  api.given.submitProfile().respondWith(() => submission.promise);
  await form.when.filled(validProfile);
  await form.when.tabbed();
  const field = form.get.corporationNumber();
  const submit = form.get.submit();
  expect(field.get.statusMessage()).toHaveRole("status");
  expect(field.get.statusMessage()).toHaveTextContent(
    t("verification.checking"),
  );
  expect(field.input.get.control()).toHaveAttribute("aria-busy", "true");
  await submit.when.clicked();
  expect(submit.get.button()).toBeDisabled();
  form.when.submitEventDispatched();
  expect(api.get.submittedProfiles()).toHaveLength(0);

  verification.resolve(HttpResponse.json({ valid: true, corporationNumber }));
  await waitFor(() =>
    expect(api.get.submittedProfiles()).toEqual([validProfile]),
  );
  expect(submit.get.button()).toHaveAttribute("aria-busy", "true");
  form.when.submitEventDispatched();
  submission.resolve(new HttpResponse(null, { status: 200 }));

  await waitFor(() => expect(submit.get.button()).toBeEnabled());
  expect(api.get.corporationRequests()).toHaveLength(1);
  expect(api.get.submittedProfiles()).toHaveLength(1);
});

it("announces the HTTP 400 message and lets the user retry", async () => {
  const { api, form } = renderForm();
  api.given.validateCorporationNumber(corporationNumber).success();
  api.given.submitProfile().failure({ message: duplicateProfileMessage });
  await form.when.filled(validProfile);
  await form.when.pressedEnter();

  await waitFor(() =>
    expect(form.get.result().get.message()).toHaveRole("alert"),
  );
  expect(form.get.result().get.message()).toHaveTextContent(
    duplicateProfileMessage,
  );
  expect(form.get.submit().get.button()).toBeEnabled();
});

it("announces a retry message when profile submission fails on the network", async () => {
  const { api, form } = renderForm();
  api.given.validateCorporationNumber(corporationNumber).success();
  api.given.submitProfile().networkError();
  await form.when.filled(validProfile);
  await form.when.pressedEnter();

  await waitFor(() =>
    expect(form.get.result().get.message()).toHaveRole("alert"),
  );
  expect(form.get.result().get.message()).toHaveTextContent(
    t("submission.unavailable"),
  );
  expect(form.get.submit().get.button()).toBeEnabled();
});
