import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

export class InputDriver {
  constructor(
    private readonly testId: string,
    private readonly user = userEvent.setup(),
  ) {}

  readonly get = {
    control: () => screen.getByTestId<HTMLInputElement>(this.testId),
    value: () => this.get.control().value,
  };

  readonly when = {
    clicked: () => this.user.click(this.get.control()),
    entered: (value: string) => this.user.type(this.get.control(), value),
    cleared: () => this.user.clear(this.get.control()),
  };
}
