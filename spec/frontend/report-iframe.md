# Report iframe

- The page shows a report in an iframe, with its path in `/report-file/<repo>/`.
- The iframe has `sandbox="allow-same-origin allow-popups"`.
- It has `allow-same-origin`, because the embedded browser blocks an iframe that does not have the origin of the page.
- It does not have `allow-scripts`, because the lint does not permit the two together. Thus a report does not run a script in the page.
- Open in a new tab shows the report with its scripts.
