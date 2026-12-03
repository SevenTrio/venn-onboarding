import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { FormFieldDriver } from "./FormFieldDriver";
import { FormField } from "./FormField";

it("connects each label and its own supporting text to the correct control", async () => {
  const user = userEvent.setup();
  const first = new FormFieldDriver("first-name", user);
  const last = new FormFieldDriver("last-name", user);
  render(
    <>
      <p id="external">Use your legal name.</p>
      <FormField
        testId="first-name"
        id="first"
        label="First name"
        aria-describedby="external"
        description="Given name"
      />
      <FormField
        testId="last-name"
        label="Last name"
        description="Family name"
      />
    </>,
  );
  expect(first.input.get.control()).toHaveAccessibleName("First name");
  expect(last.input.get.control()).toHaveAccessibleName("Last name");
  expect(first.input.get.control()).toHaveAttribute("id", "first");
  expect(first.input.get.control()).toHaveAccessibleDescription(
    "Use your legal name. Given name",
  );
  expect(last.input.get.control()).toHaveAccessibleDescription("Family name");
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
      feedback={{ kind: "error", message: "Invalid number." }}
    />,
  );
  const control = driver.input.get.control();
  expect(control).toBeInvalid();
  expect(control).toHaveAccessibleDescription(
    "Enter nine characters. Invalid number.",
  );
  expect(driver.get.errorMessage()).toHaveRole("alert");
  expect(driver.get.errorMessage()).toHaveTextContent("Invalid number.");
});

it("announces pending validation while keeping the input editable", async () => {
  const driver = new FormFieldDriver(fieldProps.testId);
  render(
    <FormField
      {...fieldProps}
      feedback={{ kind: "loading", message: "Checking number." }}
    />,
  );
  const control = driver.input.get.control();
  expect(driver.get.statusMessage()).toHaveRole("status");
  expect(driver.get.errorMessage()).toBeNull();
  expect(control).toBeValid();
  expect(control).toHaveAttribute("aria-busy", "true");
  expect(control).toHaveAccessibleDescription(
    "Enter nine characters. Checking number.",
  );
  await driver.input.when.entered("1");
  expect(driver.input.get.value()).toBe("1");
});

it("associates the success message with the validated input", () => {
  const driver = new FormFieldDriver(fieldProps.testId);
  render(
    <FormField
      {...fieldProps}
      feedback={{ kind: "valid", message: "Number verified." }}
    />,
  );
  const control = driver.input.get.control();
  expect(control).not.toHaveAttribute("aria-busy", "true");
  expect(driver.get.statusMessage()).toHaveRole("status");
  expect(driver.get.statusMessage()).toHaveTextContent("Number verified.");
  expect(control).toHaveAccessibleDescription(
    "Enter nine characters. Number verified.",
  );
});

it("removes cleared feedback from the accessible description and keeps the hint", () => {
  const driver = new FormFieldDriver(fieldProps.testId);
  const { rerender } = render(
    <FormField
      {...fieldProps}
      feedback={{ kind: "valid", message: "Number verified." }}
    />,
  );
  const control = driver.input.get.control();
  expect(control).toHaveAccessibleDescription(
    "Enter nine characters. Number verified.",
  );

  rerender(<FormField {...fieldProps} />);
  expect(driver.get.statusMessage()).not.toBeInTheDocument();
  expect(control).toHaveAccessibleDescription("Enter nine characters.");
});
