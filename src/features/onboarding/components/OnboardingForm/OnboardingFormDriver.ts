import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ButtonDriver } from "@/components/ui/Button/ButtonDriver";
import { FormFieldDriver } from "@/components/ui/FormField/FormFieldDriver";
import { StatusMessageDriver } from "@/components/ui/StatusMessage/StatusMessageDriver";
import type { OnboardingFormValues } from "../../onboarding.types";

export class OnboardingFormDriver {
  constructor(
    private readonly testId: string,
    private readonly user = userEvent.setup(),
  ) {}

  private field(name: keyof OnboardingFormValues) {
    return new FormFieldDriver(`${this.testId}.${name}`, this.user);
  }

  readonly get = {
    form: () => screen.getByTestId<HTMLFormElement>(this.testId),
    firstName: () => this.field("firstName"),
    lastName: () => this.field("lastName"),
    phone: () => this.field("phone"),
    corporationNumber: () => this.field("corporationNumber"),
    submit: () => new ButtonDriver(`${this.testId}.submit`, this.user),
    result: () => new StatusMessageDriver(`${this.testId}.result`),
  };

  readonly when = {
    filled: async (values: Partial<OnboardingFormValues>) => {
      for (const name of [
        "firstName",
        "lastName",
        "phone",
        "corporationNumber",
      ] as const) {
        const value = values[name];
        if (value !== undefined)
          await this.field(name).input.when.entered(value);
      }
    },
    tabbed: () => this.user.tab(),
    pressedEnter: () => this.user.keyboard("{Enter}"),
    submitEventDispatched: () => {
      fireEvent.submit(this.get.form());
    },
  };
}
