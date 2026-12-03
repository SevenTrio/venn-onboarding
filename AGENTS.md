<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## UI component tests and drivers

- Give every reusable UI component a required `testId: string` prop and apply it as `data-testid` on its root element. Use a distinct ID for each instance rendered together.
- Colocate `<Component>Driver.ts` and `<Component>.test.tsx` with the component. Each UI driver takes the component's `testId` in its constructor. Use that driver in the component's unit tests and compose it into higher-level drivers.
- Derive IDs for child controls and messages from the parent's ID, for example `${testId}.input` and `${testId}.errorMessage`. Pass the derived ID to the child driver. Use `getByTestId` for required elements and `queryByTestId` for elements that may be absent.
- Keep DOM lookup inside the driver. Use test IDs to locate elements and assert their accessible names, roles, descriptions, and focus in the test. Keep label and ARIA relationships available to assistive technology independently of test IDs.
- Write a separate test for each independent behavior or variant. Render the relevant state directly. Use `rerender` when the transition itself matters, such as a button becoming interactive after loading. Keep assertions that describe the same behavior together.

## Driver conventions

- Expose the sections relevant to each driver. Use `given` for scenario setup and mock responses, `when` for user actions and asynchronous progression, and `get` for child drivers, elements, observable state, captured requests, and call counts.
- Compose existing drivers for nested controls and share the user-event session for interactions within one scenario.
- Return observable results from drivers and keep expectations in the tests. Keep driver queries independent of CSS classes, private state, and React internals.
- Return promises from asynchronous driver actions and await them in tests. Synchronize on observable UI changes or requests using Testing Library queries, `waitFor`, or a controlled mock response.
