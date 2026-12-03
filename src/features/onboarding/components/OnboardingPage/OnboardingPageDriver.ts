import { createElement } from "react";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiMockDriver } from "@/test/drivers/ApiMockDriver";
import { renderWithLocale } from "@/test/i18n";
import { OnboardingFormDriver } from "../OnboardingForm/OnboardingFormDriver";
import { OnboardingPage } from "./OnboardingPage";

export class OnboardingPageDriver {
  private readonly apiMock = new ApiMockDriver();
  private readonly user = userEvent.setup();

  constructor(private readonly testId: string) {}

  readonly given = {
    apiMock: this.apiMock.given,
    pageRendered: () =>
      renderWithLocale(createElement(OnboardingPage, { testId: this.testId })),
  };

  readonly get = {
    apiMock: this.apiMock.get,
    heading: () => screen.getByTestId(`${this.testId}.heading`),
    step: () => screen.getByTestId(`${this.testId}.step`),
    form: () => new OnboardingFormDriver(`${this.testId}.form`, this.user),
  };
}
