import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

export class ButtonDriver {
  constructor(
    private readonly testId: string,
    private readonly user = userEvent.setup(),
  ) {}

  readonly get = {
    button: () => screen.getByTestId<HTMLButtonElement>(this.testId),
  };

  readonly when = {
    clicked: () => this.user.click(this.get.button()),
  };
}
