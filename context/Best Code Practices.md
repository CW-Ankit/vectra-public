# Best Code Practices - Vectra

This document defines the coding standards and best practices for the Vectra project to ensure maintainability, scalability, and security across the monorepo.

## 1. TypeScript & Type Safety

- **No `any`**: Avoid the `any` type at all costs. Use `unknown` if the type is truly unknown, or define a proper interface/type.
- **Interfaces over Types**: Use `interface` for object definitions to allow for extensibility. Use `type` for unions, intersections, or primitives.
- **Strongly Typed API Responses**: Every API route should have a defined request and response shape.
- **Zod/Validation**: Validate all incoming request bodies and query parameters before passing them to core logic.

## 2. Linting & Formatting

- **ESLint**: Mandatory use of ESLint for static analysis. No code should be committed with linting errors.
- **Prettier**: Mandatory use of Prettier for consistent code styling. All files must be formatted on save or via a pre-commit hook.
- **Strict Mode**: Maintain `strict: true` in `tsconfig.json` to ensure maximum type safety.

## 3. Project Architecture & Layering

The project follows a layered architecture to separate concerns:

- **UI Layer (`apps/web/components`)**: Purely presentational. No direct database calls.
- **API Layer (`apps/web/app/api`)**: Handles HTTP concerns (cookies, status codes, request parsing). Delegates logic to Actions.
- **Action Layer (`packages/db/actions`)**: Contains the business logic. Coordinates between different models and utility packages.
- **Data/Utility Layer (`packages/db`, `packages/utils`)**: Low-level operations (Mongoose queries, Third-party API calls).

## 4. Database Practices (MongoDB/Mongoose)

- **Lean Queries**: Use `.lean()` for all read-only operations to improve performance and reduce memory usage.
- **Projections**: Always use projections (e.g., `{ name: 1, updatedAt: 1 }`) to fetch only the fields required by the caller.
- **Atomic Updates**: Use `findOneAndUpdate` or `updateMany` with `$set` and `$unset` instead of fetching a document, modifying it in JS, and saving it.
- **Indexing**: Ensure fields used in frequent queries (like `userId`, `telegramId`, `status`) are indexed in the schema.
- **Validation**: Define strict Mongoose schemas with required fields and unique constraints.

## 5. Security Standards

- **Authorization**: Every action in `packages/db/actions` MUST take a `userId` as an argument and include it in the query filter to prevent unauthorized data access (IDOR).
- **Secrets Management**: Never hardcode secrets. Use environment variables.
- **Password Security**: Always use `bcryptjs` for hashing; never store passwords in plain text.
- **Session Management**: Use `jose` for JWTs. Set cookies as `httpOnly` and `secure` in production.

## 6. API Design

- **Consistent Response Shape**: Use a consistent JSON structure for success and error responses:
  - Success: `{ data: T }`
  - Error: `{ error: string, code?: string }`
- **HTTP Status Codes**: Use appropriate codes (200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Internal Server Error).
- **Statelessness**: API routes should remain stateless, relying on the JWT session.

## 7. Utility & Helper Functions

- **Pure Functions**: Aim for pure functions in `packages/utils` to make them easily testable.
- **Error Handling**: Throw descriptive errors in utilities; catch and translate them into user-friendly messages in the API layer.
- **Single Responsibility**: Each utility function should do one thing well (e.g., `uploadToTelegram` should only handle the upload, not the DB record creation).

## 8. Documentation & Commenting

- **Self-Documenting Code**: Prioritize clear variable and function naming over comments. If a function needs a comment to explain *what* it does, consider renaming it.
- **The "Why", Not the "What"**: Avoid comments that describe the code (e.g., `// set user to null`). Instead, use comments to explain *why* a specific decision was made or why a complex workaround is necessary (e.g., `// Using a timeout here because the Telegram API occasionally returns a 429 during bulk uploads`).
- **JSDoc Standard**: All exported functions in `packages/` must use JSDoc to define:
  - `@param`: Description and type of parameters.
  - `@returns`: Description of the return value.
  - `@throws`: Specific errors the function may throw.
- **Complexity Warnings**: For complex regular expressions or algorithmic logic, provide a brief explanation of the logic to help future maintainers.
- **Actionable Markers**: Use `TODO:` for planned improvements and `FIXME:` for known bugs, always including a brief explanation or a reference to an issue.

## 9. Performance & Optimization

- **Async/Await**: Use `Promise.all()` when executing independent asynchronous operations (e.g., fetching folders and files simultaneously).
- **Buffering**: When handling files, use buffers or streams carefully to avoid memory overflows with large files.
- **Caching**: Implement caching strategies for frequently accessed metadata if latency becomes an issue.

## 10. Git & Workflow (Refer to AGENTS.md)

- **Atomic Commits**: Keep commits small and focused on a single change.
- **Descriptive Messages**: Use conventional commit messages (e.g., `feat(auth): add password reset`).
- **No Force Push**: Never force push to main.
- **Verification**: Run `npm run check` after every change to ensure type safety and linting compliance.
