# Venn onboarding

The app implements the first screen of the Venn onboarding flow. It collects a first name, last name, Canadian phone number, and corporation number, then submits a profile to the QA service.

## Local setup

Use Node.js 24.x and pnpm 11.15.0, as used in CI. Install pnpm with `npm install --global pnpm@11.15.0` if needed.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The app needs no environment variables. Live validation and submission require browser access to the configured QA API. Use synthetic data when submitting test profiles.

| Command             | Purpose                                                |
| ------------------- | ------------------------------------------------------ |
| `pnpm dev`          | Start the development server                           |
| `pnpm format`       | Format source files, this README, and CI configuration |
| `pnpm format:check` | Check formatting                                       |
| `pnpm lint`         | Run ESLint                                             |
| `pnpm typecheck`    | Generate Next.js route types and run TypeScript checks |
| `pnpm test`         | Run the automated suite once                           |
| `pnpm test:watch`   | Run tests in watch mode                                |
| `pnpm build`        | Create the production build                            |
| `pnpm start`        | Serve the production build locally                     |

## Translations

Edit app-owned copy in [the English catalog](src/i18n/messages/en.json). `next-intl` types message keys and interpolation arguments from this catalog. `pnpm typecheck` regenerates the local message declaration before checking types.

## Form behavior

- All fields are required and validate on blur and on submit. Names are trimmed before validation and submission and must be at most 50 characters each.
- The phone number must start with `+1` and contain only digits after the plus sign. Full phone metadata verifies that it belongs to Canada. The API receives the number in E.164 format.
- A corporation number must be exactly nine characters long. The QA API determines whether that value is valid. Editing the number invalidates its previous result, and submission reuses a pending validation of the current value.
- A successful submission displays an inline confirmation. Backend validation messages are shown in the form, and service failures show a retry message. The “Step 1 of 5” label is static. This app implements only the first screen.

## Implementation and tests

The Next.js App Router renders the page, with a client component for the interactive form. React Hook Form manages field and submission state, and Zod defines local validation rules. A typed Fetch client calls the two QA endpoints directly from the browser. Tailwind CSS keeps layout and state styles close to the components, with shared design tokens in the global stylesheet.

Vitest, React Testing Library, and user-event cover form behavior, keyboard focus, and accessibility relationships. MSW intercepts requests so tests can assert payloads, stale-response handling, and error states independently of the QA service. GitHub Actions runs formatting, lint, type checks, tests, and the production build on pushes and pull requests.

The [implementation plan](docs/IMPLEMENTATION_PLAN.md) includes the design reference and API contract.
