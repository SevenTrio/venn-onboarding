import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { FormFieldDriver } from "./FormFieldDriver";
import { FormField } from "./FormField";

const legalNameHint = "Use your legal name.";
const firstLabel = "First name";
const lastLabel = "Last name";
const givenNameHint = "Given name";
const familyNameHint = "Family name";
const invalidMessage = "Invalid number.";
const checkingMessage = "Checking number.";
const verifiedMessage = "Number verified.";

it("connects each label and its own supporting text to the correct control", async () => {
  const user = userEvent.setup();
  const first = new FormFieldDriver("first-name", user);
  const last = new FormFieldDriver("last-name", user);
  render(
    <>
      <p id="external">{legalNameHint}</p>
      <FormField
        testId="first-name"
        id="first"
        label={firstLabel}
        aria-describedby="external"
        description={givenNameHint}
      />
      <FormField
        testId="last-name"
        label={lastLabel}
        description={familyNameHint}
      />
    </>,
  );
  expect(first.input.get.control()).toHaveAccessibleName(firstLabel);
  expect(last.input.get.control()).toHaveAccessibleName(lastLabel);
  expect(first.input.get.control()).toHaveAttribute("id", "first");
  expect(first.input.get.control()).toHaveAccessibleDescription(
    `${legalNameHint} ${givenNameHint}`,
  );
  expect(last.input.get.control()).toHaveAccessibleDescription(familyNameHint);
  await last.when.labelClicked();
  expect(last.input.get.control()).toHaveFocus();
});

const fieldProps = {
  testId: "corporation",
  label: "Corporation number",
  description: "Enter nine characters.",
};

it("associates the error alert with the invalid input", () => {
  const driver = new FormFieldDriver(fieldProps.testId);
  render(
    <FormField
      {...fieldProps}
      feedback={{ kind: "error", message: invalidMessage }}
    />,
  );
  const control = driver.input.get.control();
  expect(control).toBeInvalid();
  expect(control).toHaveAccessibleDescription(
    `${fieldProps.description} ${invalidMessage}`,
  );
  expect(driver.get.errorMessage()).toHaveRole("alert");
  expect(driver.get.errorMessage()).toHaveTextContent(invalidMessage);
});

it("announces pending validation while keeping the input editable", async () => {
  const driver = new FormFieldDriver(fieldProps.testId);
  render(
    <FormField
      {...fieldProps}
      feedback={{ kind: "loading", message: checkingMessage }}
    />,
  );
  const control = driver.input.get.control();
  expect(driver.get.statusMessage()).toHaveRole("status");
  expect(driver.get.errorMessage()).toBeNull();
  expect(control).toBeValid();
  expect(control).toHaveAttribute("aria-busy", "true");
  expect(control).toHaveAccessibleDescription(
    `${fieldProps.description} ${checkingMessage}`,
  );
  await driver.input.when.entered("1");
  expect(driver.input.get.value()).toBe("1");
});

it("associates the success message with the validated input", () => {
  const driver = new FormFieldDriver(fieldProps.testId);
  render(
    <FormField
      {...fieldProps}
      feedback={{ kind: "valid", message: verifiedMessage }}
    />,
  );
  const control = driver.input.get.control();
  expect(control).not.toHaveAttribute("aria-busy", "true");
  expect(driver.get.statusMessage()).toHaveRole("status");
  expect(driver.get.statusMessage()).toHaveTextContent(verifiedMessage);
  expect(control).toHaveAccessibleDescription(
    `${fieldProps.description} ${verifiedMessage}`,
  );
});

it("removes cleared feedback from the accessible description and keeps the hint", () => {
  const driver = new FormFieldDriver(fieldProps.testId);
  const { rerender } = render(
    <FormField
      {...fieldProps}
      feedback={{ kind: "valid", message: verifiedMessage }}
    />,
  );
  const control = driver.input.get.control();
  expect(control).toHaveAccessibleDescription(
    `${fieldProps.description} ${verifiedMessage}`,
  );

  rerender(<FormField {...fieldProps} />);
  expect(driver.get.statusMessage()).not.toBeInTheDocument();
  expect(control).toHaveAccessibleDescription(fieldProps.description);
});
