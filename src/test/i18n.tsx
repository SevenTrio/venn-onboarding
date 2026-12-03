import { render } from "@testing-library/react";
import { createTranslator, NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { defaultLocale } from "@/i18n/config";
import messages from "@/i18n/messages/en.json";

const config = { locale: defaultLocale, messages } as const;
export const translateOnboarding = createTranslator({
  ...config,
  namespace: "onboarding",
});

export function renderWithLocale(children: ReactNode) {
  return render(
    <NextIntlClientProvider {...config}>{children}</NextIntlClientProvider>,
  );
}
