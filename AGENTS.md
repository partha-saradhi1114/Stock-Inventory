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

## Project rules

- Stock changes only through `public.post_ledger_entry` called from a posting function (e.g. `post_stock_entry`); never write `stock_ledger` or a quantity column directly. Why: on-hand stock must always equal the sum of immutable ledger rows.
- Every posting workflow is a `SECURITY DEFINER` database function that checks `has_permission(...)` and `user_branch_ids()` itself; document tables stay read-only to the browser. Why: permissions must hold server-side, not just in the UI.
- Permissions are checked with `has_permission(code)` / `useAccess().can(code)`, never by role name (owner bypass lives inside `has_permission`). Why: the role→permission matrix is editable data.
- Document numbers come from `public.next_document_number(branch, doc_type)`. Why: one gap-free, per-branch, per-financial-year series with no duplicates.
- Simple list+form screens use `src/components/master-crud.tsx` with the untyped `db` client from `src/lib/db.ts`; RLS still applies. Why: one consistent pattern for search, paging and forms.
- No seeded or fake operational records (products, stock, invoices); only reference data (roles, permissions, units, categories, the two branches). Why: user requirement.
- Unbuilt modules are listed as `planned` items in `src/lib/nav.ts` and render the planned page; move an item to `built` only when its workflow works end to end.
