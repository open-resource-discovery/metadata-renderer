# Playground browser tests

These Playwright tests load the production website with its real bundled CSS. They cover Chromium and WebKit at desktop and phone widths, in light and dark themes. Each test waits for Docusaurus hydration and explicitly selects the site's theme using its generated storage namespace.

Install dependencies and browser binaries from the repository root:

```bash
npm ci
npm run build
npm --prefix website ci
npm --prefix website exec -- playwright install chromium webkit
```

Run the suite:

```bash
npm run test:playground
```

The command builds the library and website, starts its own production server on port 4173, and stops that server afterward. It requires that port to be free and leaves existing development servers running.

Run one browser, viewport, and theme combination:

```bash
npm run test:playground -- --project=webkit-mobile-dark
```

Coverage includes:

- Dropdown height and label alignment across viewport changes.
- Compact Copy/Clear controls, header borders, and right alignment on desktop.
- Desktop toolbar button visibility, hidden desktop settings tabs, and mobile settings navigation.
- Dropdown opacity, viewport bounds, pointer stacking, Escape handling, and option selection.
- Color picker bounds, hex/slider/pointer edits, and clearing component overrides.
- Options selector styling and selection.
- Example links, click and keyboard selection, mobile Preview navigation, and delayed Monaco startup.
- Clear and example selection cancelling pending typing updates.
- Site-theme following, custom theme persistence, and document/splitter preservation across viewport changes.

Unexpected JavaScript exceptions fail the tests. The fixture excludes only the browser's two known ResizeObserver delivery notifications, which can occur transiently during layout changes.

Failures save screenshots and traces in `website/test-results`. Open the HTML report with:

```bash
npm --prefix website exec -- playwright show-report
```

CI runs the same suite and uploads its report and failure artifacts.
