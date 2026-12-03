# Implementation Plan

## Objective

Build a production-ready onboarding form that closely follows the reference design and provides reliable validation, API integration, testing, accessibility, and responsive behavior.

The solution should remain proportionate to a four-field form. It should be clearly structured and ready for review without introducing unnecessary infrastructure or abstractions.

Apply production discipline proportionally to the scope. The implementation should be reliable, typed, accessible, tested, understandable, and ready for a normal pull-request review without introducing unrelated infrastructure or functionality.

## Scope

The form contains the following required fields:

1. First name
2. Last name
3. Canadian phone number
4. Corporation number

The application must:

- Validate fields when they lose focus.
- Validate all fields again during submission.
- Validate the corporation number asynchronously through the corporation-number API.
- Submit valid form data through the profile-details API.
- Display field-level validation messages.
- Handle successful submissions, backend validation failures, and network failures.
- Follow the reference design.
- Include automated integration tests for essential behavior.

## Design reference

![Onboarding form with side-by-side name fields, an inline corporation-number error, and a full-width Submit button](./onboarding-form-mockup.png)

## Technical decisions

### Application framework

Use the Next.js App Router with React and TypeScript in strict mode. Keep the page and layout server-rendered by default, and isolate interactive form behavior within a focused Client Component boundary.

- `app/page.tsx` remains a Server Component.
- The interactive onboarding form is a Client Component.
- Make API requests directly from the browser to the configured endpoints.
- Do not add Route Handlers, Server Actions, or an API proxy without a concrete functional need.

### Form management

Use React Hook Form with:

- `mode: "onBlur"` for the required validation timing.
- Zod for synchronous schema validation.
- React Hook Form state for touched fields, errors, submission state, and form validity.
- A separate asynchronous validation function for the corporation number.

### Validation

Use Zod for:

- Required-field validation.
- Trimming and validating names.
- Name length limits.
- Corporation-number format validation.
- Phone-format validation before detailed phone parsing.

Use `libphonenumber-js/max` for Canadian phone-number validation. A `+1` prefix alone is insufficient because Canada, the United States, and several other regions share country calling code `1`.

The parsed phone number must:

- Start with `+1`.
- Contain no special characters other than the leading `+`.
- Be valid according to the library's full metadata.
- Resolve to country `CA`.

### API communication

Use the native Fetch API through a small typed API module. Axios and TanStack Query are unnecessary for two one-off requests.

The API module will:

- Keep URLs and request logic outside UI components.
- Define response types.
- Read the GET validation result from JSON. For the profile POST, accept an empty HTTP `200` as success and parse the JSON message on HTTP `400`.
- Convert expected backend responses into typed application errors.
- Preserve unexpected network failures as a distinct error category.

### Styling

Use:

- Tailwind CSS for component and responsive styles.
- Tailwind theme variables for shared colors, spacing, radii, shadows, and content widths.
- Global CSS for the Tailwind import and the small number of genuinely application-wide base rules.
- `clsx` for conditional validation and status classes.
- No UI component library.
- No CSS Modules unless an exceptional style cannot be expressed clearly with Tailwind utilities.

Use Tailwind to keep responsive and state-based styles close to the components. Capture repeated utility combinations in reusable UI components instead of copying them throughout the feature.

### Testing

Use:

- Vitest as the test runner.
- React Testing Library for rendering and user-oriented assertions.
- `@testing-library/user-event` for realistic interaction.
- MSW for intercepting GET and POST requests at the network boundary.
- `jest-dom` matchers for accessible DOM assertions.

Testing infrastructure must be established during the initial project setup, before feature implementation begins. Tests should be added alongside each behavior rather than postponed until the feature is considered finished. A feature is complete only when its required behavior and relevant failure states are covered by tests.

Use composable test drivers to keep tests readable and express them through the user's interactions with the application. Drivers should organize their API into `given`, `when`, and `get` sections:

- `given` configures the scenario, including MSW responses, request delays, backend failures, and other preconditions.
- `when` performs user behavior or advances an asynchronous scenario.
- `get` retrieves child drivers, accessible elements, displayed state, captured requests, and call counts.

### Code quality

Use:

- ESLint.
- Prettier.
- TypeScript strict mode.
- Scripts for linting, type-checking, testing, and creating a production build.
- GitHub Actions to run all checks for every push and pull request.

## Proposed project structure

```text
src/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   └── ui/
│       ├── Button/
│       │   └── Button.tsx
│       ├── FormField/
│       │   └── FormField.tsx
│       ├── Input/
│       │   └── Input.tsx
│       └── StatusMessage/
│           └── StatusMessage.tsx
│
├── features/
│   └── onboarding/
│       ├── api/
│       │   └── onboardingApi.ts
│       ├── components/
│       │   ├── OnboardingForm.tsx
│       │   └── OnboardingPage.tsx
│       ├── hooks/
│       │   ├── useCorporationNumberValidation.ts
│       │   └── useOnboardingForm.ts
│       ├── validation/
│       │   └── onboardingSchema.ts
│       └── onboarding.types.ts
│
└── test/
    ├── drivers/
    │   ├── ApiMockDriver.ts
    │   ├── InputDriver.ts
    │   ├── OnboardingFormDriver.ts
    │   └── OnboardingPageDriver.ts
    ├── msw/
    │   ├── handlers.ts
    │   └── server.ts
    └── setup.ts
```

The exact structure may be adjusted during implementation when another boundary is clearer. The goal is cohesive responsibilities, understandable code, and good testability rather than maximizing or minimizing the number of files.

## Custom-hook strategy

Move cohesive stateful logic into custom hooks to keep components focused on rendering and interaction. Custom hooks should expose small, understandable APIs and make complex behavior easier to test and reuse.

Good candidates include:

- `useCorporationNumberValidation` for request state, cancellation, stale-response protection, and tracking which value has passed validation.
- `useOnboardingForm` for coordinating React Hook Form, submission state, backend errors, and the corporation-validation hook when this keeps the form component easier to read.

Use either or both hooks depending on where the final code is most cohesive. Each custom hook should package recognizable behavior behind a small, understandable API.

## UI component responsibilities

### Input

`Input` is a stateless wrapper around the native `input` element.

Responsibilities:

- Accept normal native input properties.
- Forward its ref for React Hook Form.
- Accept external class names when necessary.
- Apply invalid, valid, disabled, and loading visual states.
- Preserve native semantics and accessibility.
- Contain no business validation logic.

Tailwind classes should define the default appearance, with conditional validation and status classes composed through `clsx`.

### FormField

`FormField` owns the presentation and accessibility relationship between:

- Label.
- Input control.
- Optional supporting text.
- Validation state.
- Error message.
- Optional asynchronous-validation indicator.

It should ensure that labels, controls, descriptions, and error messages use correctly connected IDs.

### Button

`Button` is a reusable wrapper around the native `button` element.

Responsibilities:

- Support normal native button properties.
- Support the primary visual style.
- Support disabled and loading states.
- Preserve the correct `type` value.
- Render the onboarding Submit button full width with a black background and the right arrow shown in the reference design.
- Prevent the loading state from removing the button's accessible name.

### StatusMessage

`StatusMessage` presents form-level feedback.

Variants:

- Success.
- Error.
- Informational status if needed.

It should use an appropriate live region so submission outcomes are announced by assistive technology.

### OnboardingForm

`OnboardingForm` composes the reusable UI components and owns form behavior.

Responsibilities:

- Configure React Hook Form.
- Register fields.
- Connect Zod validation.
- Coordinate corporation-number validation.
- Submit valid data.
- Map form and request states to UI components.
- Display field-level and form-level feedback.

It should not contain raw API implementation details or large blocks of styling logic.

### OnboardingPage

`OnboardingPage` owns feature-level presentation:

- Page layout.
- “Step 1 of 5” text.
- Form card.
- Responsive outer spacing.
- Page-level heading.

A generic `Card` component is unnecessary unless another card is introduced.

## Tailwind theme and global CSS

The global stylesheet should contain:

- The Tailwind CSS import.
- Tailwind theme variables for project-specific design tokens.
- Body background, default typography, and text color.
- Any minimal base-layer rules that genuinely apply to the entire application.

Tailwind's Preflight provides the base reset, so a second custom reset should not duplicate it. Project-specific values should be defined through the Tailwind theme instead of repeatedly using arbitrary values.

Suggested theme-token categories:

- Text, muted text, surface, border, error, success, and focus colors.
- Input and card border radii.
- Control heights.
- Common spacing values.
- Card shadow.
- Content-width limits.

Components should consume these values through Tailwind utilities. Repeated styling patterns should be encapsulated by `Input`, `Button`, `FormField`, and `StatusMessage` rather than extracted into large custom CSS class collections.

Example global stylesheet structure:

```css
@import "tailwindcss";

@theme {
  --color-page: #f7f7f7;
  --color-surface: #ffffff;
  --color-border: #d7d7d7;
  --color-error: #d92d20;
  --color-success: #15803d;
  --radius-control: 0.75rem;
  --radius-card: 1.5rem;
  --shadow-card: 0 1px 3px rgb(0 0 0 / 8%);
}

@layer base {
  body {
    @apply bg-page text-neutral-950 antialiased;
  }
}
```

Avoid creating a separate Tailwind component class for every element. Prefer utilities within reusable React components so that the component remains the single source of truth for its appearance and behavior.

## Detailed validation behavior

### First name

- Required after trimming whitespace.
- Maximum 50 characters.
- Validate on blur and submit.
- Use `autocomplete="given-name"`.

### Last name

- Required after trimming whitespace.
- Maximum 50 characters.
- Validate on blur and submit.
- Use `autocomplete="family-name"`.

### Phone number

- Required.
- Must begin with `+1`.
- May contain only a leading `+` followed by digits.
- Must be a valid Canadian number.
- Validate on blur and submit.
- Use `type="tel"` and `autocomplete="tel"`.

Do not silently reformat the submitted value unless the behavior is clearly communicated. Prefer submitting the normalized E.164 value returned by the phone parser.

### Corporation number

- Required.
- Exactly nine characters. Keep the value as a string to preserve leading zeros.
- Run local format validation before making an API request.
- Validate through the API on blur.
- Revalidate during submission if the current value has not already passed API validation.
- Do not hardcode known valid corporation numbers.

## Corporation-number validation flow

1. The user changes the corporation number.
2. Any successful result associated with the previous value becomes invalid immediately.
3. When the input loses focus, check that the value is present and exactly nine characters long.
4. If local validation fails, show the local error and do not call the API.
5. If local validation passes, show a checking state and call:

   `GET https://fe-hometask-api.qa.vault.tryvault.com/corporation-number/:number`

   Encode the entered value as a single URL path segment when replacing `:number`.

6. On success, record that the exact current value has passed validation. Example response: `{"corporationNumber":"123456789","valid":true}`.
7. On rejection, display the backend message under the field. Example response: `{"valid":false,"message":"Invalid corporation number"}`.
8. The brief leaves the rejection status unspecified. Handle the documented rejection body as a field error, including when returned with HTTP `404`.
9. Treat connection failures, timeouts, and malformed responses as system errors with a retry message.
10. Ensure that an older request cannot overwrite the result for a newer value. Use `AbortController` or a request sequence identifier.

## Submission flow

1. The user selects Submit.
2. Guard against duplicate submissions before validation begins.
3. React Hook Form validates every field.
4. The application confirms that the current corporation number has passed asynchronous validation.
5. If validation for that value is pending from blur, await the same request. Otherwise, validate it if needed.
6. Focus the first invalid field when validation fails.
7. If the form is valid, enter the submitting state and disable the submit button.
8. Send:

   `POST https://fe-hometask-api.qa.vault.tryvault.com/profile-details`

9. Submit a JSON body with this shape:

```json
{
  "firstName": "Hello",
  "lastName": "World",
  "corporationNumber": "826417395",
  "phone": "+13062776103"
}
```

10. On HTTP `200`, show a clear success confirmation without parsing a response body.
11. On HTTP `400`, parse and display the backend message.
12. On an unexpected or network failure, show a general retry message.
13. Release the submission guard and restore the interactive state when the attempt finishes, including after validation failure.

## Accessibility requirements

- Use semantic `form`, `label`, `input`, and `button` elements.
- Connect every label with its input.
- Apply `aria-invalid` when a field is invalid.
- Connect error messages using `aria-describedby`.
- Use `role="alert"` or an appropriate `aria-live` region for newly displayed errors and submission results.
- Provide a visible keyboard focus indicator.
- Do not use color as the only indication of an error or success state.
- Preserve sufficient color contrast.
- Ensure the form is completely usable with a keyboard.
- Keep touch targets comfortably sized on mobile devices.
- Focus the first invalid field after an unsuccessful submission.

## Responsive behavior

Desktop:

- Center the card within the page.
- Display first name and last name in a two-column grid.
- Display phone and corporation number as full-width rows.

Mobile:

- Change the name grid to a single column.
- Reduce outer page padding.
- Keep the form card and controls within the viewport.
- Preserve comfortable vertical spacing and touch-target sizes.

The responsive breakpoint should be based on where the layout stops fitting naturally rather than on a specific device model.

## Test-driver architecture

Tests should use drivers as a small domain-specific language for interacting with the page. Drivers may compose other drivers so that page-level tests remain concise without duplicating query or interaction logic.

### Driver composition

- `OnboardingPageDriver` is the main entry point. It owns page rendering and exposes the form and API mock drivers.
- `OnboardingFormDriver` exposes the form fields, submit button, and form-level status.
- `InputDriver` encapsulates accessible input lookup, user interaction, current value, and associated error text.
- `ApiMockDriver` configures MSW responses and records observable request information such as call count and request body.
- Additional small drivers may be introduced when a UI component has repeated interaction or state-reading behavior.

An `OnboardingPageDriver` can therefore return an `OnboardingFormDriver`, which returns individual `InputDriver` instances. The same lower-level driver can be reused by component tests and page integration tests.

### Driver API conventions

Every driver should expose the sections that are relevant to its responsibility:

```ts
driver.given // scenario setup and API mocks
driver.when  // behavior and asynchronous progression
driver.get   // child drivers and observable state
```

Examples:

- `driver.given.apiMock.validateCorporationNumber("123456789").success()`
- `driver.given.apiMock.submitProfile().failure({ message: "Invalid phone number" })`
- `driver.get.corporationNumberInput().when.entered("123456789")`
- `driver.get.phoneNumberInput().when.clicked()`
- `driver.when.networkDelayPassed()`
- `driver.get.corporationNumberInput().get.value()`
- `driver.get.corporationNumberInput().get.errorMessage()`
- `driver.given.apiMock.validateCorporationNumber.callsCount`

Interaction methods and asynchronous progression methods should return promises and be awaited. A method such as `networkDelayPassed()` should wait for an observable request or UI state through Testing Library utilities; it should not use an arbitrary real-time sleep that makes the suite slow or flaky.

Drivers should query the page through accessible roles, labels, and names whenever possible. They should not depend on private component state, CSS class names, or React implementation details.

Drivers should generally return state rather than contain test-specific assertions. Assertions remain visible in the test so the expected behavior is easy to review.

### Example page test

```ts
describe("onboarding page", () => {
  let driver: OnboardingPageDriver;

  beforeEach(() => {
    driver = new OnboardingPageDriver();

    driver.given.apiMock
      .validateCorporationNumber("123456789")
      .success();

    driver.create();
  });

  it("validates the corporation number on blur", async () => {
    await driver.get
      .corporationNumberInput()
      .when.entered("123456789");

    await driver.get.phoneNumberInput().when.clicked();
    await driver.when.networkDelayPassed();

    expect(driver.get.corporationNumberInput().get.value()).toBe(
      "123456789",
    );
    expect(
      driver.given.apiMock.validateCorporationNumber.callsCount,
    ).toBe(1);
    expect(
      driver.get.corporationNumberInput().get.errorMessage(),
    ).not.toBeInTheDocument();
  });
});
```

The exact fluent API may evolve during implementation, but it should preserve the `given`/`when`/`get` separation and composability described above.

## Integration-test plan

Tests should verify observable user behavior rather than component implementation details.

Each group of tests should be implemented with the corresponding feature rather than accumulated for a final testing phase.

### Rendering and accessibility

- Renders all four inputs with accessible labels.
- Renders the submit button with the correct accessible name.
- Associates displayed errors with their corresponding inputs.

### Required fields

- Submitting an empty form displays an error for every required field.
- The first invalid field receives focus.

### Names

- A name longer than 50 characters displays an error on blur.
- Valid names clear their errors.

### Phone number

- Rejects a missing phone number.
- Rejects a number without `+1`.
- Rejects spaces, parentheses, hyphens, or other prohibited characters.
- Rejects a valid `+1` number belonging to a country other than Canada.
- Accepts a valid Canadian phone number.

### Corporation number

- Rejects values shorter or longer than nine characters without calling the API. A nine-character alphanumeric value reaches the API for validation.
- Calls the validation endpoint when a locally valid value loses focus.
- Shows a checking state while validation is pending.
- Accepts a valid API response.
- Displays the backend message for an invalid number.
- Handles a network failure without crashing.
- Invalidates the previous result when the value changes.
- Does not allow a stale request to validate a newer value incorrectly.

Known valid values supplied for testing only: `826417395`, `158739264`, `123456789`, `591863427`, `312574689`, `287965143`, `265398741`, `762354918`, `468721395`, `624719583`.

### Submission

- Does not POST when the form is invalid.
- Sends the exact expected request body when the form is valid.
- Disables the submit button while the request is pending.
- Prevents duplicate submission, including when a blur-triggered GET is pending. Repeated submit attempts share one GET and send at most one POST after validation succeeds.
- Displays confirmation when the POST returns HTTP `200` with an empty body.
- Displays the backend message for an HTTP `400` response.
- Displays a general message for an unexpected network failure.

## Error-state model

Keep three categories of errors distinct:

1. Client validation errors, such as a missing name or malformed phone number.
2. Expected backend validation errors, such as an invalid corporation or phone number.
3. Unexpected system errors, such as a failed connection or malformed response.

Field-specific backend errors should be attached to the relevant field when possible. General failures should appear in `StatusMessage` near the submit button.

## Repository and documentation

The repository should include a concise README containing:

- Project overview.
- Local setup instructions.
- Required Node.js version.
- Development, lint, type-check, test, and build commands.
- Technical decisions and their rationale.
- Validation behavior.
- Testing approach.
- Implementation decisions for behavior not otherwise specified.
- Any known limitations.
- A live preview link if the project is deployed.

Ensure the repository is accessible to reviewers before submission.

## Implementation decisions

- Render “Step 1 of 5” as static design content only.
- Implement only the onboarding form. Do not implement or navigate to another step.
- A successful POST displays an inline success confirmation rather than navigating to an unspecified next step.
- Check corporation-number length locally and let the API determine validity.
- Names are trimmed before validation and submission.
- The phone number is submitted in normalized E.164 format.

## Features intentionally excluded

- Redux, Zustand, or another global state library.
- TanStack Query or Axios.
- CSS Modules or another parallel styling system.
- A UI component framework.
- Next.js Route Handlers or Server Actions.
- Authentication.
- A database.
- Multiple routes without a functional requirement.
- Hardcoded valid corporation numbers.
- Excessive abstractions for single-use layout elements.

## Delivery priorities

The work should be prioritized so the core submission remains complete even if optional polish takes longer than expected.

### P0: Required for submission

- All defined form fields and behaviors.
- On-blur and submit validation.
- Correct Canadian phone-number validation.
- Asynchronous corporation-number validation through the configured API.
- Protection against stale corporation-validation results.
- Correct POST request and response handling.
- Clear loading, disabled, success, backend-error, and network-error states.
- Accessible labels, descriptions, errors, focus behavior, and live feedback.
- Responsive desktop and mobile layouts.
- Integration tests for the critical user flows.
- Passing lint, type-check, test, and production-build commands.
- A clear README and an accessible repository.

### P1: Important polish

- Precise visual matching and interaction polish.
- GitHub Actions for automated checks.
- Additional edge-case tests beyond the critical paths.
- A publicly accessible live preview.
- Subtle transitions that do not compromise accessibility.

### P2: Optional if time remains

- A small end-to-end smoke test.
- Additional non-critical test coverage.
- Further reusable-component generalization supported by an actual use case.
- Additional visual polish outside the reference design.

Completing and polishing P0 is more important than implementing every optional enhancement.

## Pull-request readiness review

Before submission, review the project as if it were a pull request from another engineer:

- Each file has a clear and quickly understandable purpose.
- Component and hook boundaries reflect cohesive responsibilities.
- Names are consistent and describe intent.
- Validation rules are not unnecessarily duplicated.
- Promises and asynchronous failures are handled.
- Loading, success, validation, and failure states are reachable and tested.
- There are no console errors, warnings, debugging statements, or dead code.
- Comments explain non-obvious decisions rather than restating the code.
- Accessibility relationships remain correct in every state.
- The application can be installed, tested, built, and run using only the README.
- The final diff looks deliberate and reviewable rather than generated or over-expanded.

## Implementation sequence

### Phase 1: Project setup

- Create the Next.js App Router project.
- Enable TypeScript strict mode.
- Configure ESLint and Prettier.
- Enable Tailwind CSS through the Next.js project scaffold.
- Install runtime and testing dependencies.
- Configure Vitest, React Testing Library, `user-event`, `jest-dom`, and MSW.
- Create the global test setup and MSW server lifecycle.
- Establish the `given`/`when`/`get` driver conventions.
- Add the initial `OnboardingPageDriver` shell and verify that the test environment can render the page.
- Define the initial Tailwind theme tokens and global base styles.
- Add scripts for linting, type-checking, tests, and build.
- Run the initial test, lint, type-check, and build commands before feature work begins.

### Phase 2: Domain and API layer

- Define form and API response types.
- Create the Zod schema.
- Implement Canadian phone validation.
- Implement corporation-number validation API function.
- Implement profile-submission API function.
- Define expected error types.
- Implement the API mock driver and its MSW response builders.
- Add tests for response parsing, expected validation failures, and network failures as the API functions are implemented.

### Phase 3: Reusable UI components

- Implement Input.
- Implement FormField.
- Implement Button.
- Implement StatusMessage.
- Implement or extend reusable UI drivers, including `InputDriver`.
- Verify focus, disabled, invalid, and loading states.
- Add the relevant component behavior and accessibility tests alongside each component.

### Phase 4: Feature implementation

- Implement OnboardingPage.
- Implement OnboardingForm.
- Connect React Hook Form and Zod.
- Build out `OnboardingFormDriver` and compose it into `OnboardingPageDriver`.
- Add synchronous field validation together with its tests.
- Add asynchronous corporation validation together with success, invalid-response, network-error, and stale-response tests.
- Add submission behavior together with success, backend-error, network-error, and duplicate-submission tests.
- Add success and failure states together with their accessibility assertions.

### Phase 5: Visual implementation

- Match the provided spacing, typography, borders, radii, and button styling.
- Implement the desktop two-column name layout.
- Implement the mobile single-column layout.
- Check loading, validation, success, and error states visually.
- Keep behavioral tests passing while presentation is refined.
- Add or update accessibility assertions when styling changes state presentation.

### Phase 6: Test hardening and coverage review

- Review the tests already created throughout Phases 1–5.
- Fill any remaining gaps in the critical flows.
- Confirm the drivers remain composable and do not expose implementation details.
- Remove duplicated driver behavior and unclear test setup.
- Confirm race-condition and error-response coverage for corporation validation.
- Confirm the suite runs deterministically without relying on the live API or arbitrary time delays.

### Phase 7: Delivery quality

- Run formatting, linting, type-checking, tests, and production build.
- Test the live APIs manually.
- Perform keyboard-only testing.
- Check desktop and mobile layouts.
- Add the README.
- Add GitHub Actions.
- Deploy a preview if time permits.
- Confirm repository access before submission.

## Definition of done

The project is ready for delivery when:

- All four fields work as specified.
- Validation occurs on blur and submit.
- Corporation validation uses the real API and handles invalid responses correctly.
- Valid data is sent to the profile endpoint in the required shape.
- Success, backend validation, and network failures are clearly represented.
- The interface closely matches the reference design.
- Desktop and mobile layouts work correctly.
- Keyboard and screen-reader relationships are implemented.
- Essential integration tests pass.
- Linting, type-checking, tests, and the production build all pass.
- The README explains setup, implementation decisions, and commands.
- The repository is accessible to the review team.
