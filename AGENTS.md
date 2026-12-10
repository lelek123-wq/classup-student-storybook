<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Linting

The `lint` script runs Oxlint with the rules in `oxlint.config.ts`.
Run it after changing code and fix each finding in the code: do not disable a
rule, add an ignore or add a cast. Fix type errors first.

Common findings:

- Unhandled promise: `await` it, return it or give it a `.catch()`. Use `void`
  only when a failure needs no handling.
- `as` cast: check the value instead.
- `sort()` or `reverse()`: use `toSorted()` or `toReversed()`.
- Impure render: read the clock, random values and refs in an effect or a
  handler.
- Component defined inside a component: move it to module level.
- File over 600 lines: move a component, hook or helper into its own file.

## ClassUp architecture
- Public pages show only isolated fictional demo fixtures when signed out; authenticated school reads use `getSchoolData` with `requireSupabaseAuth` and RLS to avoid exposing student information.
- Keep academic, observation and council mutations in `src/lib/classup.functions.ts`; database policies enforce the staff role independently of UI controls.
- Keep roles in `user_roles`; new accounts await coordinator approval, except the verified reserved initial coordinator, to prevent self-assigned privileges.
- Student detail uses a non-nested route filename so its full page replaces the student list rather than rendering beneath it.
- Photos use a private Storage bucket and expiring signed URLs; no public student photo links.
- Council decisions are immutable and attributed to the authenticated coordinator to preserve the final record.
- Keep URL filters and school year in route search, and shared school presentation in `src/components/classup` for consistency across pages.
- Password recovery recognizes the auth recovery event and verifies an already-established session because the auth client consumes URL tokens before React mounts; hosted auth remains responsible for authorizing password updates.
- Auth and password-recovery pages do not load school records, preventing school-query suspension from remounting and clearing their forms.
