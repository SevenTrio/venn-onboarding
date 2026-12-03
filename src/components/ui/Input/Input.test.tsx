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
  const driver = new InputDriver("phone", user);
  render(
    <Input
      testId="phone"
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
  await driver.when.entered("+1");
  await user.tab();
  expect(driver.get.value()).toBe("+1");
  expect(onChange).toHaveBeenCalled();
  expect(onBlur).toHaveBeenCalledOnce();
});

it("skips a disabled input during keyboard navigation and prevents editing", async () => {
  const user = userEvent.setup();
  const driver = new InputDriver("name", user);
  render(
    <>
      <Input testId="name" aria-label={nameLabel} disabled />
      <Input testId="next" aria-label={nextLabel} />
    </>,
  );
  await user.tab();
  expect(new InputDriver("next", user).get.control()).toHaveFocus();
  await driver.when.entered("Ada");
  expect(driver.get.control()).toBeDisabled();
  expect(driver.get.value()).toBe("");
});
