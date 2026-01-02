# User Credit E2E Tests

End-to-end tests for the User Credit frontend using Playwright.

## Running Tests

```bash
# Run all e2e tests (headless)
pnpm test:e2e

# Run with UI mode (interactive)
pnpm test:e2e:ui

# Run with browser visible
pnpm test:e2e:headed

# Debug mode (step through tests)
pnpm test:e2e:debug

# View test report
pnpm test:e2e:report

# Generate tests with codegen
pnpm test:e2e:codegen
```

## Test Structure

Tests will be added here as the credit features are developed.

## Configuration

See `playwright.config.ts` for configuration details.

## CI/CD

E2E tests run automatically in CI/CD pipeline on push to main branch.
