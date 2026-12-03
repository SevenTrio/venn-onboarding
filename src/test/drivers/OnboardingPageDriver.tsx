import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Page from "@/app/page";

export class OnboardingPageDriver {
  readonly given = {
    pageRendered: () => render(<Page />),
  };

  readonly when = {
    user: userEvent.setup(),
  };

  readonly get = {
    heading: () => screen.getByRole("heading", { level: 1 }),
  };
}
