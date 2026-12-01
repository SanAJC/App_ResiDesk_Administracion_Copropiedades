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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Use separate TanStack content routes inside the root shared shell for each management module; this preserves direct navigation and per-page metadata.
- Keep demonstration data in the root DemoProvider, in memory only; the requested views must not simulate secure authentication or claim to send real emails or persist uploads.
- Keep shared date validation in browser-safe domain helpers with concrete tests; forms and tests must use the same assembly notice rule.
- Keep dashboard analytics in a shared browser-safe component using shadcn ChartContainer and Recharts; this keeps chart presentation separate from management forms.
- Share the standalone access and registration presentation and browser-safe validation schemas; these remain explicit previews without account creation or invitation-code verification until real authentication is requested.
- Keep resident content in standalone resident routes with its own shell and browser-safe shared controls; residents must not inherit administrative navigation.
- Render the access building once behind a transparent masked frame; a single coordinate system keeps the inside and outside image continuous.
