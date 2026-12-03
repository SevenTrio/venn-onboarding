import { screen } from "@testing-library/react";

export class StatusMessageDriver {
  constructor(private readonly testId: string) {}

  readonly get = {
    message: () => screen.getByTestId(this.testId),
  };
}
