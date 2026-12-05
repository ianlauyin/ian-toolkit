# Reports

The server gives the list of the report repos and the report files.

- The reports are in `report/` of this repo, with the repo name `ian-work-center`, and in `report/` of each project in `conf/projects.json`.
- `conf/projects.json` is optional and local. It is a JSON object with one entry for each project: `"<name>": {"path": "~/..."}`. A project name can have a `/`.
- The toolkit only reads the reports of the projects. A repo with no `report/` folder is not in the list.
- A report is an `.html` file in a folder that is directly in `report/`, thus `report/*/*.html`. A file directly in `report/` and a file in a deeper folder are not reports.
- The path of a report is `<folder>/<file>`. The files are in path sequence.
- The title is from the `<title>` in the first 4096 bytes of the file, or empty when no title is there.
- The server gives the files in `/report-file/<repo>/`. It reads the paths in `conf/projects.json` for these file routes only when it starts.
