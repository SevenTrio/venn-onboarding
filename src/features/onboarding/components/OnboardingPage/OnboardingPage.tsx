import { OnboardingForm } from "../OnboardingForm/OnboardingForm";

export function OnboardingPage({ testId }: { testId: string }) {
  const headingId = `${testId}.heading`;

  return (
    <main data-testid={testId} className="mx-auto max-w-form px-4 py-8">
      <section className="grid gap-field-gap rounded-card bg-surface p-6 shadow-card">
        <p data-testid={`${testId}.step`} className="text-sm text-muted">
          Step 1 of 5
        </p>
        <h1
          id={headingId}
          data-testid={headingId}
          className="text-2xl font-semibold"
        >
          Onboarding Form
        </h1>
        <OnboardingForm testId={`${testId}.form`} labelledBy={headingId} />
      </section>
    </main>
  );
}
