# Part Name Generator Tool

React + Vite ERP-style app for generating standardized part names and unique part codes, with an approval workflow. Data is stored by JSON Server in `server/db.json`.

## Run

```bash
npm install
npm run dev        # JSON Server on :3001 + Vite on :5173 (proxied as /api)
```

Open http://localhost:5173.

| Script | Purpose |
|---|---|
| `npm run dev` | API + web together |
| `npm run server` / `npm run client` | Run either one alone |
| `npm run db:reset` | Restore `server/db.json` from `server/db.seed.json` (also reloads a running API) |
| `npm run build` | Production build |

## Demo users

There is no real authentication. Switch user from the profile menu (top right):

| User | Role | Can |
|---|---|---|
| Kaushik Dalvi | Administrator | Everything, including master data and settings |
| Vikram Shah | Approver | Approve / reject, create BOC |
| Rahul Mehta | Part Creator | Create parts, edit/delete own pending or rejected parts |

## Workflow

1. **Part Name Generator** – pick a material type → **Go** → choose Type / L1–L11 values → **Generate Code** → set UOM, group, sub group → **Save** (review dialog) → part enters *Pending Approval*.
2. **Pending Approvals** – approve/reject with remarks (single or bulk). Click a row and press **F10** to approve it; **↑/↓** move, **Enter** opens details. Shortcuts are ignored while typing in a field or while a dialog is open.
3. **Approved Parts / Part Code Search** – select approved parts → **Create BOC for Approved Items**.
4. Rejected parts can be edited and resubmitted; the part code never changes.

## Configuration (Settings, admin only)

- **Material Types** – code, name, **code rule** (prefix, separator, digits, start number) and **naming rule** (template, case, max length), default UOM / group / sub group.
  Types that share a prefix (the three `YCOP` types) share one number series, so codes never collide.
- **Property Configuration** – per material type: Type and L1–L11 levels, name, code, mandatory, display order, include-in-name, prefix/suffix, active; and each property's dropdown values with abbreviations.
- **General** – duplicate-description check, remark requirements, self-approval, editing approved parts, deletable statuses, BOC prefix, etc.

### Naming template syntax

```
{TYPE} {L1} {L2}[X{L3}] {L4}[ {L5}]
```

`{TYPE}`, `{L1}`…`{L11}`, `{MT_CODE}`, `{MT_NAME}` are replaced by the selected value (its abbreviation when set). Text inside `[ ]` is dropped when any token in it is empty. With no template, included properties are joined in display order.

## Assumptions

Business rules the reference screens do not define are configurable rather than fixed:

- **BOC** – the document behind "Create BOC" isn't specified. The app stamps the selected approved parts with a BOC reference (`PREFIX-YYYYMMDD-HHMMSS`), logs it in approval history, and downloads the batch as CSV.
- **Part code format** – defaults to `PREFIX-000001`; change it per material type.
- **Duplicates** – part codes are unique, checked in the client and enforced by the API (HTTP 409). Duplicate descriptions within a material type are blocked by default (setting).

## Structure

```
server/            JSON Server + validation middleware, db.json, seed
src/
  components/      layout, common, forms, tables, charts, ui (shadcn-style)
  pages/           one folder per screen
  services/        api.js, partNameService.js (naming engine), partCodeService.js,
                   partService.js, approvalService.js, bocService.js
  context/         settings, auth (simulated), master data, parts
  hooks/ utils/ config/ routes/ styles/
```

`partNameService.js` contains only pure functions, so the naming engine can run in the UI, in validation and in seed scripts.
