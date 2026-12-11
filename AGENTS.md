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

## Architecture

- All AI calls go through the single streaming route `src/routes/api/ai.ts`, validated by the union in `src/lib/ai-tools.ts`; prompts live in `src/lib/ai-prompts.server.ts`. Why: one place keeps the gateway key, model and limits server-side.
- A new AI tool adds a variant to that union, a prompt case, a route file using `ToolPage` + `useAiTool`, and an entry in `src/lib/nav.ts`. Why: sidebar, dashboard and layout stay in sync.
- The research tool searches the web first in `src/lib/web-search.server.ts` (Perplexity `POST /search` through the connector gateway, the only endpoint the managed connection allows), passes the results to the model, and the route appends the source links itself. Why: links are never model-written, and Perplexity chat/sonar endpoints are blocked on this connection.
- The route streams plain text; a mid-stream failure is sent after `STREAM_ERROR_MARK`. Why: HTTP status cannot change once streaming starts.
- The app is dark-only: `:root` and `.dark` share one token set in `src/styles.css`. Why: the brand is a single navy/charcoal palette.
- No UI may show hard-coded AI output or made-up statistics. Why: owner requirement for genuine AI responses.
