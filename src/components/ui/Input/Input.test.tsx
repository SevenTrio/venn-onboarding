import { createRef } from "react";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { InputDriver } from "./InputDriver";
import { Input } from "./Input";

const phoneLabel = "Phone number";
const nameLabel = "Name";
const nextLabel = "Next";

it("forwards the input ref, native attributes and form events", async () => {
  const ref = createRef<HTMLInputElement>();
  const onBlur = vi.fn();
  const onChange = vi.fn();
  const user = userEvent.setup();
  const testId = "phone";
  const enteredValue = "+1";
  const driver = new InputDriver(testId, user);
  render(
    <Input
      testId={testId}
      aria-label={phoneLabel}
      type="tel"
      name="phone"
      autoComplete="tel"
      ref={ref}
      onBlur={onBlur}
      onChange={onChange}
    />,
  );
  expect(driver.get.control()).toBe(ref.current);
  expect(driver.get.control()).toHaveAttribute("autocomplete", "tel");
  await user.tab();
  expect(driver.get.control()).toHaveFocus();
  await driver.when.entered(enteredValue);
  await user.tab();
  expect(driver.get.value()).toBe(enteredValue);
  expect(onChange).toHaveBeenCalled();
  expect(onBlur).toHaveBeenCalledOnce();
});

it("skips a disabled input during keyboard navigation and prevents editing", async () => {
  const user = userEvent.setup();
  const nameTestId = "name";
  const nextTestId = "next";
  const driver = new InputDriver(nameTestId, user);
  const next = new InputDriver(nextTestId, user);
  render(
    <>
      <Input testId={nameTestId} aria-label={nameLabel} disabled />
      <Input testId={nextTestId} aria-label={nextLabel} />
    </>,
  );
  await user.tab();
  expect(next.get.control()).toHaveFocus();
  await driver.when.entered("Ada");
  expect(driver.get.control()).toBeDisabled();
  expect(driver.get.value()).toBe("");
});
