import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InputDriver } from "../Input/InputDriver";

export class FormFieldDriver {
  readonly input: InputDriver;

  constructor(
    private readonly testId: string,
    private readonly user = userEvent.setup(),
  ) {
    this.input = new InputDriver(`${testId}.input`, user);
  }

  readonly get = {
    errorMessage: () => screen.queryByTestId(`${this.testId}.errorMessage`),
    statusMessage: () => screen.queryByTestId(`${this.testId}.statusMessage`),
  };

  readonly when = {
    labelClicked: () =>
      this.user.click(screen.getByTestId(`${this.testId}.label`)),
  };
}
