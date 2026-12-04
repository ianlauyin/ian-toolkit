# Report style

Use this skill to write a report (`AGENTS.md` § Report). Each report has the look of the app in `app/frontend/`.

## Report types

| Report type | Template | Content |
| --- | --- | --- |
| Code Change Report | `skills/report-style/code-change.html` | The changed scope. For each code change: before and after, the reason for the change, and the side effect of the change. For a UI change: snapshots to compare. |
| Debug/Analysis Report | `skills/report-style/debug-analysis.html` | All possible causes, the related code, the potential fix. |

## Steps

1. Copy the template of the report type to `report/<topic>/<datetime>-<name>.html`.
2. Keep the `<style>` block as it is. Do not add a colour, a font or a new look.
3. Fill each section. Keep the order of the sections.
4. Put each image in `report/<topic>/<name>/`, next to the report.
5. Open the report in the app and look at it: `http://localhost:47321/report-file/ub-toolkit/<topic>/<name>.html`.

## Rules

- The report is one HTML file with its CSS in the file. It has no script and no external file other than its images.
- Do not add a script. The Report page of the app shows a report in an iframe that does not run scripts.
- Each snapshot uses the `thumb` and `zoom` links of `code-change.html`, so a click enlarges it. Each `id` is unique in the page.
- Before and after snapshots are side by side in one `ba shots` block, with a caption that tells the source of each.
- The before and after code shows only the important lines. The full diff goes in the `details` block.
- In the full diff, each line is one `span`: class `f` for a file name, `h` for an `@@` line, `d` for a removed line, `a` for an added line.
- Escape `<`, `>` and `&` in each code block.
- The last section of each report is Not checked.
- The two templates have the same `<style>` block. Change them together.
- The tokens in the templates are a copy of `app/frontend/src/style/tokens.css` and `theme-dark.css`. When a token changes there, change the templates too.
