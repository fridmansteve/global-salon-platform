# Engineering Standards

- TypeScript strict mode; avoid `any`, unsafe casts and duplicated domain types.
- Feature-first modules with clear boundaries: screens, components, hooks, services, schemas and tests.
- Keep UI components presentational; put business rules in domain/use-case modules.
- Use shared Zod schemas at input boundaries and typed API contracts.
- Do not call Supabase from arbitrary screen components; use feature services/hooks.
- Use stable query keys, explicit invalidation and bounded retries.
- Test domain rules and integration-test RLS and transactional workflows.
- Include accessible labels, touch targets, loading/empty/error states and reduced-motion fallbacks.
- Animations reinforce hierarchy and feedback; never obstruct core tasks.
- No secrets, personal data fixtures or production data in source control.
