import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Button } from "./Button";

import { ButtonDriver } from "./ButtonDriver";

const backTestId = "back";
const submitTestId = "submit";
const continueTestId = "continue";

const backLabel = "Back";
const submitLabel = "Submit";
const continueLabel = "Continue";

it("submits a native form from the keyboard when given submit type", async () => {
  const user = userEvent.setup();
  const back = new ButtonDriver(backTestId, user);
  const submit = new ButtonDriver(submitTestId, user);
  const submitted = vi.fn();
  render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submitted();
      }}
    >
      <Button testId={backTestId}>{backLabel}</Button>
      <Button testId={submitTestId} type="submit">
        {submitLabel}
      </Button>
    </form>,
  );
  await user.tab();
  expect(back.get.button()).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(submitted).not.toHaveBeenCalled();
  await user.tab();
  expect(submit.get.button()).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(submitted).toHaveBeenCalledOnce();
});

it("preserves its accessible name and ignores clicks while loading", async () => {
  const driver = new ButtonDriver(submitTestId);
  const clicked = vi.fn();
  render(
    <Button testId={submitTestId} showArrow loading onClick={clicked}>
      {submitLabel}
    </Button>,
  );
  const button = driver.get.button();
  expect(button).not.toHaveTextContent("→");
  expect(button).toHaveAccessibleName(submitLabel);
  expect(button).toHaveAttribute("aria-busy", "true");
  expect(button).toBeDisabled();
  await driver.when.clicked();
  expect(clicked).not.toHaveBeenCalled();
});

it("ignores clicks when explicitly disabled", async () => {
  const driver = new ButtonDriver(submitTestId);
  const clicked = vi.fn();
  render(
    <Button testId={submitTestId} disabled onClick={clicked}>
      {submitLabel}
    </Button>,
  );
  const button = driver.get.button();
  expect(button).not.toHaveAttribute("aria-busy", "true");
  expect(button).toBeDisabled();
  await driver.when.clicked();
  expect(clicked).not.toHaveBeenCalled();
});

it("accepts clicks again after loading finishes", async () => {
  const driver = new ButtonDriver(submitTestId);
  const clicked = vi.fn();
  const { rerender } = render(
    <Button testId={submitTestId} loading onClick={clicked}>
      {submitLabel}
    </Button>,
  );
  expect(driver.get.button()).toBeDisabled();
  rerender(
    <Button testId={submitTestId} onClick={clicked}>
      {submitLabel}
    </Button>,
  );
  expect(driver.get.button()).toBeEnabled();
  expect(driver.get.button()).not.toHaveAttribute("aria-busy", "true");
  await driver.when.clicked();
  expect(clicked).toHaveBeenCalledOnce();
});

it("shows a decorative arrow only when requested", () => {
  const driver = new ButtonDriver(continueTestId);
  const { rerender } = render(
    <Button testId={continueTestId}>{continueLabel}</Button>,
  );
  expect(driver.get.button()).not.toHaveTextContent("→");

  rerender(
    <Button testId={continueTestId} showArrow>
      {continueLabel}
    </Button>,
  );
  expect(driver.get.button()).toHaveTextContent("→");
  expect(driver.get.button()).toHaveAccessibleName(continueLabel);
});
