import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Page from "@/app/page";
import { ApiMockDriver } from "./ApiMockDriver";

export class OnboardingPageDriver {
  private readonly apiMock = new ApiMockDriver();

  readonly given = {
    apiMock: this.apiMock.given,
    pageRendered: () => render(<Page />),
  };

  readonly when = {
    user: userEvent.setup(),
  };

  readonly get = {
    apiMock: this.apiMock.get,
    heading: () => screen.getByRole("heading", { level: 1 }),
  };
}
