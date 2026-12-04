# UI audit harness

This tooling is outside `src` and does not add project dependencies. Run it
from the workspace root with `npx`:

```powershell
npx --yes --package=playwright --package=axe-core --package=lighthouse --package=chrome-launcher --call "node tools/ui-audit/audit.mjs"
npx --yes --package=playwright --call "node tools/ui-audit/demo-path.mjs"
```

Set `UI_AUDIT_BASE_URL` to override the default `http://localhost:5177`.
Reports and screenshots are written to `tools/ui-audit/out/`.

The runner reuses one browser context per viewport/theme, opens each page by
its hash URL, saves screenshots, records console and network activity, checks
document overflow and wide elements, runs axe-core, tests keyboard focus and
Escape behavior, and asserts no visible `₹0`/`NaN`, a distinct active sidebar
style, and an unclipped breadcrumb. Lighthouse performance/accessibility scores are recorded once per
page at 1440 px in light mode to limit backend traffic; the other combinations
are covered by the Playwright/axe checks. The demo-path runner tests the
overview-to-drawer-to-filter/export-to-theme-persistence flow. Missing browser
executables or unavailable app data are reported as blocked/failed, never as a
pass.

The tooling uses only `npx` package execution and does not change manifests.
