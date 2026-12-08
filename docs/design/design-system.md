# Design system

This file defines **how the app looks**: colors, fonts, spacing, components and the state of
each screen. The code must use these values (called **tokens**) and never write a color or a
size directly.

- **Inspiration:** the visual language of [artefact.com](https://www.artefact.com/) — a deep
  navy, an orange accent, a light serif font for titles, a clean sans-serif font for the
  interface, thin borders and a lot of white space. Values were read from the site's styles in
  December 2026.
- **What is not copied:** no logo, image, illustration or text from the site. The app keeps its
  own name. Both fonts are open source (SIL Open Font License) and free to use.
- **Visual preview:** open [preview.html](preview.html) in a browser to see the tokens and the
  three screens.
- **Requirements covered:** screens TEL-01 to TEL-04 and their states, RF-TSK-06 (feedback),
  RNF-05 (accessibility) and RNF-06 (360 px layout) in
  [requirements.md](../02-requirements/requirements.md).

## 1. Design principles

1. **Calm and clear.** Navy on white, one accent color, few borders. The task is the hero, not
   the decoration.
2. **One accent, used with care.** Orange marks the main action and small details (a dot, a
   hover). It is never used for long text on white, because the contrast is too low.
3. **Serif for voice, sans-serif for work.** Titles use the serif font. Everything the user
   reads or clicks while working (fields, buttons, task text) uses the sans-serif font.
4. **Every state is designed.** Loading, empty, error and success have their own look and
   message (RF-TSK-06).
5. **Accessible by default.** Text contrast of at least 4.5:1, visible focus, labels on every
   field (RNF-05).

## 2. Colors

### Brand palette

| Token | Value | Use |
|---|---|---|
| `navy-900` | `#0A1636` | Main text, primary buttons, header, dark panels |
| `navy-800` | `#313143` | Hover on navy buttons |
| `orange-500` | `#FF6436` | Accent: dot before an action, hover on links, text on navy panels |
| `slate-600` | `#5B6472` | Secondary text (descriptions, help text) |
| `slate-500` | `#7D8EA2` | Field borders, placeholders, decorative details (never small text) |
| `slate-300` | `#B3BDC7` | Disabled field borders |
| `slate-200` | `#D5DCE6` | Lines and card borders |
| `slate-100` | `#E8EEF3` | Page background, skeleton loaders, empty-state panel |
| `white` | `#FFFFFF` | Cards, dialogs, header text |

### Status colors (added for the app; the site does not have them)

The site has no error or success color. These were chosen to be clearly different from the
orange accent, so the user never confuses "error" with "main action".

| Token | Value | Use |
|---|---|---|
| `red-700` | `#B42318` | Error text, error field border, delete confirmation button |
| `red-50` | `#FEF3F2` | Background of an error message box |
| `green-700` | `#067647` | Success dot and success text |
| `green-50` | `#ECFDF3` | Background of a success message box |

### Semantic tokens (what the code uses)

The components use these names, not the palette names. This makes it easy to change a color in
one place.

| Semantic token | Palette value | Meaning |
|---|---|---|
| `background` | `slate-100` | Page background |
| `surface` | `white` | Cards, form, dialog |
| `foreground` | `navy-900` | Main text |
| `muted-foreground` | `slate-600` | Secondary text |
| `subtle-foreground` | `slate-500` | Placeholders, counters (large or non-essential text) |
| `border` | `slate-200` | Card and divider lines |
| `input-border` | `slate-500` | Field borders (3.4:1, so the field edge is visible) |
| `primary` / `primary-foreground` | `navy-900` / `white` | Primary button |
| `accent` / `accent-foreground` | `orange-500` / `navy-900` | Accent button, dot |
| `destructive` / `destructive-foreground` | `red-700` / `white` | Delete confirmation |
| `success` | `green-700` | Success messages |
| `ring` | `navy-900` (on light), `orange-500` (on navy) | Keyboard focus outline |

### Contrast check

Every text pair was checked against WCAG 2.2 (4.5:1 for normal text, 3:1 for large text and
interface parts).

| Text / background | Ratio | Result |
|---|---|---|
| `navy-900` on `white` | 17.8:1 | ✅ any text |
| `navy-900` on `slate-100` | 15.2:1 | ✅ any text |
| `slate-600` on `white` | 6.0:1 | ✅ any text |
| `slate-600` on `slate-100` | 5.1:1 | ✅ any text |
| `slate-500` on `white` | 3.4:1 | ⚠️ field borders and large text only (meets 3:1 for interface parts) |
| `slate-300` on `white` | 1.9:1 | ❌ not enough for a field border; disabled state only |
| `orange-500` on `navy-900` | 6.0:1 | ✅ any text |
| `navy-900` on `orange-500` | 6.0:1 | ✅ button text |
| `orange-500` on `white` | 2.9:1 | ❌ never for text or focus; dot and decoration only |
| `white` on `red-700` | 6.6:1 | ✅ button text |
| `red-700` on `white` | 6.6:1 | ✅ error text |
| `green-700` on `white` | 5.7:1 | ✅ success text |
| `red-700` on `red-50` | 6.1:1 | ✅ error box text |

## 3. Typography

Two fonts, both available through `next/font/google` (no external request at run time):

- **Spectral** (serif, weight 400) — page titles and dialog titles. Slight negative letter
  spacing, like the site.
- **Geist** (sans-serif, weights 400 and 500) — everything else.

| Token | Font | Size / line height | Weight | Letter spacing | Use |
|---|---|---|---|---|---|
| `display` | Spectral | 34 / 37 px (40 / 44 px on desktop) | 400 | -0.025em | Page title ("Tasks") |
| `title` | Spectral | 26 / 32 px | 400 | -0.015em | Empty state title, dialog title, header app name |
| `eyebrow` | Geist | 13 / 20 px | 500 | +0.06em, UPPERCASE | Small label above a title ("NEW TASK") |
| `task-title` | Geist | 17 / 24 px | 500 | normal | Title of a task in the list |
| `body` | Geist | 16 / 24 px | 400 | normal | Normal text, field values |
| `body-sm` | Geist | 15 / 24 px | 400 | normal | Task description, dialog text |
| `label` | Geist | 14 / 20 px | 500 | normal | Field labels, buttons |
| `caption` | Geist | 13 / 20 px | 400 | normal | Creation date, help text, character counter, error message |

## 4. Spacing, layout and shape

| Token | Value | Use |
|---|---|---|
| Spacing scale | 4, 8, 12, 16, 24, 32, 48, 64 px | All margins and paddings come from this list |
| `radius` | 4 px | Buttons, fields, cards, dialogs (the site uses 4 px everywhere) |
| `radius-full` | 9999 px | Dots and spinners |
| Content width | max 720 px, centered | List and form are one column, easy to read |
| Page margin | 16 px (phone), 32 px (from 768 px) | Side space |
| Header height | 64 px | Navy band at the top |
| Control height | 40 px | Buttons and single-line fields (good touch target) |
| Shadow | none on cards; `0 8px 24px rgb(10 22 54 / 0.12)` on dialogs and toasts | Flat look, like the site |
| Breakpoints | 360 px (minimum), 768 px (tablet), 1024 px (desktop) | RNF-06 |

**Motion:** 200 ms with the easing `cubic-bezier(.16, 1, .3, 1)` (the site's curve). When the
user's system asks for reduced motion, animations are turned off.

**Icons:** [Lucide](https://lucide.dev/) icons (the default set of shadcn/ui), 16 px, stroke
width 1.5, always next to a text label or with an `aria-label`.

## 5. Components

Each component lists its variants and states. "Focus" always means a 2 px outline in the `ring`
color with a 2 px gap, visible only when the user navigates with the keyboard.

### Button

| Variant | Look | Use |
|---|---|---|
| `primary` | Navy background, white text. Hover: `navy-800`. | Main action on a light area: "Save task" |
| `accent` | White background, navy text, **orange dot** before the label. On the navy header. | "New task" in the header (like the site's main call to action) |
| `outline` | Transparent, 1 px `slate-200` border, navy text. Hover: `slate-100` background. | Secondary action: "Cancel" |
| `ghost` | No border, navy text, arrow "→" after the label. Hover: orange underline (the text stays navy, because orange text on white is not readable enough). | Text links such as "← Back to tasks" |
| `destructive` | `red-700` background, white text. | Only inside the delete confirmation |

Size: 40 px high, 16 px side padding, `label` text. States: hover, focus, **loading** (label
changes to "Saving…"/"Deleting…", a small spinner appears, the button cannot be clicked again —
RF-TSK-06) and disabled (50% opacity).

### Text field and text area

- Label above the field (`label`), always visible. Required fields show "(required)" in
  `muted-foreground`, not only a "*".
- Field: white, 1 px `input-border`, 4 px radius, 40 px high (text area: at least 120 px,
  grows with the text).
- Help text and **character counter** below, in `caption` (for example "12 / 120").
- **Error state:** border and message in `red-700`, with an icon. The message says what to do:
  "Title is required." The field gets `aria-invalid` and the message is linked with
  `aria-describedby`.

### Task item (in the list)

White card with a 1 px `border`, 16 px padding (24 px on desktop), 12 px gap between cards.

- `task-title` (one line on phone, then "…"; full title on hover/focus through a tooltip).
- Description in `body-sm` `muted-foreground`, at most 3 lines. If empty, nothing is shown.
- Dates in `caption` `muted-foreground`, for example "Created on 8 Dec 2026, 14:30". When the
  task was edited, add " · Updated on 8 Dec 2026, 16:05" (RN-09).
- Actions on the right (below on phone): two icon buttons with the same look — a **pencil**
  ("Edit", a link to the edit page, `aria-label="Edit task <title>"`) and a **trash can**
  ("Delete", `aria-label="Delete task <title>"`). 40 × 40 px, muted color, navy on hover.

### Confirmation dialog

White, 4 px radius, max 400 px wide, dialog shadow. `title` "Delete this task?", the task title
in bold, and the text "This cannot be undone." (A deleted task is kept in memory but never shown
again, so for the user it is gone — RN-10.) Buttons: "Cancel" (outline, gets the focus
first) and "Delete" (destructive). Closes with Esc. Focus stays inside the dialog while it is
open.

### Toast (short message after an action)

Appears at the bottom right (bottom center on phone), above the content, for 4 seconds. Navy
background, white text, a **dot** on the left: green for success, red for error. Error toasts
stay until closed and can have a "Try again" action. Read by screen readers (`role="status"` for
success, `role="alert"` for errors).

### App header

Navy band, 64 px high. On the left, the app name in `title` white. On the right, a text link
"API logs" (white, orange underline on hover) and the "New task" `accent` button. On a phone, the
link moves into the page footer. A light dot pattern (small `slate-500` dots at low opacity) can decorate the
band, as a nod to the site's dotted look.

## 6. Screen states

How each state of each screen looks (screens and states come from the requirements).

| Screen | State | Look |
|---|---|---|
| TEL-01 List | list | `display` title "Tasks" (no eyebrow), a counter ("25 tasks"), the task cards |
| TEL-01 List | empty | `slate-100` panel with dot pattern, `title` "No tasks yet", text "Create your first task, or generate sample tasks to try the app.", `primary` button "New task" and `outline` button "Generate 50 sample tasks" |
| TEL-01 List | with tasks | Next to the counter, a small `outline` button "Generate 50 sample tasks" (RF-TSK-08) |
| TEL-01 List | generating samples | The generate button in loading state ("Generating…"), then toast "50 sample tasks added" |
| TEL-01 List | loading more | 2 skeleton cards (`slate-100` blocks with a soft pulse) at the end of the list, text "Loading more tasks…" for screen readers |
| TEL-01 List | end of list | Centered `eyebrow` "No more tasks" in `muted-foreground` |
| TEL-01 List | delete success / error | Toast "Task deleted" (green dot) / "Could not delete the task. Try again." (red dot, "Try again" action) |
| TEL-02 / TEL-03 Form | empty / filled | Eyebrow "NEW TASK" or "EDIT TASK", `display` title, the form card with Title, Description, and the buttons "Save task" + "Cancel" |
| TEL-02 / TEL-03 Form | field error | Field error state (see Text field) and focus moves to the first field with an error |
| TEL-02 / TEL-03 Form | saving | "Save task" button in loading state; fields read-only |
| TEL-02 / TEL-03 Form | save error | `red-50` box at the top of the form with the message from the server in simple words |
| TEL-03 Edit | loading | No skeleton: the task is read from memory while the page renders on the server, so the page arrives complete. (A `loading.tsx` would start streaming before "not found" is known and turn the 404 status into 200.) |
| TEL-04 API logs | summary + table | Eyebrow "API USAGE", `display` title "API logs". Three numbers on top (total calls, error rate, average duration) as small white cards. Below, a table: time, procedure, type, source, duration, result. Result `ok` uses a green dot; error codes use a red dot and the code in `red-700`. On a phone, each row becomes a small card |
| TEL-04 API logs | empty | `title` "No API calls yet", text "Use the app and come back here." |
| TEL-03 Edit | not found | `title` "Task not found", text "It may have been deleted.", ghost link "← Back to tasks" |

## 7. How the tokens go into the code (for the architecture step)

The architecture step (QA-12) decides the UI library. The recommended option is **Tailwind CSS
with a few shadcn/ui components**. In that case:

- The semantic tokens become CSS variables in the global stylesheet, with the same names that
  shadcn/ui expects (`--background`, `--foreground`, `--primary`, `--primary-foreground`,
  `--accent`, `--accent-foreground`, `--destructive`, `--muted-foreground`, `--border`,
  `--input`, `--ring`, `--radius`), plus `--surface` and `--success`.
- The fonts are loaded with `next/font/google` and exposed as `--font-sans` (Geist) and
  `--font-serif` (Spectral).
- Components used from shadcn/ui: Button, Input, Textarea, Label, AlertDialog, Skeleton and
  Sonner (toasts). Each one is restyled only through the tokens.

If the answer to QA-12 is plain CSS, the same CSS variables are used directly.
