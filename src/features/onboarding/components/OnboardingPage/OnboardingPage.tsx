import { useTranslations } from "next-intl";
import { OnboardingForm } from "../OnboardingForm/OnboardingForm";

export function OnboardingPage({ testId }: { testId: string }) {
  const t = useTranslations("onboarding");
  const headingId = `${testId}.heading`;

  return (
    <main
      data-testid={testId}
      className="grid min-h-svh justify-items-center gap-8 px-4 py-6 sm:grid-rows-[1fr_auto_1fr] sm:px-8 sm:pt-11 sm:pb-17 max-sm:content-start"
    >
      <p data-testid={`${testId}.step`} className="text-center text-xl">
        {t("step", { current: 1, total: 5 })}
      </p>
      <section className="grid w-full max-w-form gap-6 rounded-card border border-card-border bg-surface p-5 sm:p-8">
        <h1
          id={headingId}
          data-testid={headingId}
          className="text-center text-2xl font-normal sm:text-form-title"
        >
          {t("title")}
        </h1>
        <OnboardingForm testId={`${testId}.form`} labelledBy={headingId} />
      </section>
    </main>
  );
}
