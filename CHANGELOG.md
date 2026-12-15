# CHANGELOG

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) rules.

## [[1.1.5](https://github.com/open-resource-discovery/metadata-renderer/releases/tag/rel/1.1.4)] - 2026-12-07

### Changed

- Update A2A Editor to `0.4.9`

## [[1.1.4](https://github.com/open-resource-discovery/metadata-renderer/releases/tag/rel/1.1.4)] - 2026-12-04

### Security

- Hardened dependency installation in the library and website with disabled lifecycle
  scripts, explicit script-denial rules, a two-day minimum release age, and a pinned
  npm 11.20.0 CI bootstrap. Repository development requires npm 11.20.0 or later.
- Restricted workflow token permissions and checkout credentials, limited release and
  Pages deployment jobs to `main`, and enabled provenance for npm publishing.
- Limited PR previews to branches in this repository and removed the privileged
  `workflow_run` worker for fork previews.
- Added review ownership for workflow and dependency configuration and enabled
  Renovate's GitHub Actions digest-pinning policy.

### Changed

- Updated the A2A editor to `^0.4.8`, MCP server card UI to `^0.2.5`, overlay editor
  to `^0.2.4`, and shared UI components to `^0.3.2`, with refreshed lockfiles.
- Set the library's declared Node.js minimum to 22.23.5 and its generated JavaScript
  target to ES2022. Unit-test CI covers Node 22.23.5, Node 24, and the latest stable
  release; npm releases build and publish on Node 22.23.5.
- Development, regular CI builds, and website workflows now use the latest stable
  Node.js release; the private website requires Node.js 26 or later. Added `.nvmrc`
  and protected the consumer minimum and release runtime from automatic Renovate
  updates.
- Pinned the website's Docusaurus worker dependency to `tinypool@2.1.2`.
- Documented the remaining CSN dependency constraint: the current renderer and its
  pinned specification declare Node.js 24 or later, so strict-engine installations
  still require that version.

### Fixed

- CI now reads an exact stable Node.js version from `.nvmrc`, maintained by Renovate
  with prereleases excluded, so tooling jobs cannot resolve the `node` alias to an
  alpha release rejected by npm and Docusaurus.
- Website start, build, and browser-test commands now invoke required builds
  explicitly, so they still run when automatic pre-scripts are disabled.
- PR preview cleanup no longer installs build tooling when a pull request closes.

## [[1.1.3](https://github.com/open-resource-discovery/metadata-renderer/releases/tag/rel/1.1.3)] - 2026-11-12

### Fixed

- OpenAPI: removed the unscoped `a` / `a:hover` rules from the renderer's styles.
  They shipped unscoped in the aggregated `dist/index.css`, so they restyled every
  anchor on the consumer's host page (link color, underline, cursor) instead of only
  Scalar's own output.
- OpenAPI: the preview no longer logs React 19's "Attempted to synchronously unmount
  a root while React was already rendering" warning. The renderer now mounts Scalar
  directly via `createApiReference` instead of `@scalar/api-reference-react`, whose
  effect cleanup tore down synchronously during React's commit (Vue `app.unmount()` →
  `@scalar/react-renderer`'s nested react-dom `root.unmount()`). Teardown is deferred
  to a microtask so it runs after the host commit finishes. Each mount gets its own
  fresh child container so an outgoing instance's deferred teardown can't blank out the
  incoming one on remount (e.g. toggling custom attributes, or StrictMode). No Scalar
  version change — `@scalar/api-reference` is added as an exact pin (`1.77.0`) so it
  stays externalized and matches the inlined CSS.

## [[1.1.2](https://github.com/open-resource-discovery/metadata-renderer/releases/tag/rel/1.1.2)] - 2026-10-27

### Fixed

- Pinned `@scalar/api-reference-react`, `@scalar/react-renderer`, and `@scalar/types`
  to exact versions. Scalar's layout grid and search modal use Vue scoped styles
  (hash-coupled CSS↔JS); because the lib inlines Scalar's CSS but externalizes its
  JS, a caret range let consumers resolve a different Scalar version, breaking the
  OpenAPI layout (stacked, full-width sidebar) and the search modal. Exact pins keep
  the inlined CSS and the consumer-resolved JS on the same version.

### Changed

- Upgraded `@open-resource-discovery/a2a-editor` to `^0.4.7` and
  `@open-resource-discovery/mcp-server-card-ui` to `^0.2.4`, which confine the
  ui-components `.ord-ui` preflight reset to their card roots — the bundled
  `dist/index.css` no longer leaks that reset onto a host app's own `.ord-ui`
  elements.

## [[1.1.1](https://github.com/open-resource-discovery/metadata-renderer/releases/tag/rel/1.1.1)] - 2026-10-21

### Fixed

- OpenAPI: the preview no longer grows far beyond its content when the host doesn't give it a fixed
  height. The Scalar sidebar height is now capped at the visible height of the nearest scroll
  container (or the viewport), so the layout can no longer get stuck at a past, larger height.

## [[1.1.0](https://github.com/open-resource-discovery/metadata-renderer/releases/tag/rel/1.1.0)] - 2026-10-21

### Added

- Added Neo Nephos footer (swizzled Docusaurus `Footer` component) with EU/NextGenerationEU funding notice, Linux Foundation Europe copyright, and theme-aware Neonephos logo, matching the `a2a-editor` and `overlay-editor` sites.
- Added `@easyops-cn/docusaurus-search-local` for full-text doc search in the navbar.
- Styled the navbar GitHub button and search bar to match the `a2a-editor` site (GitHub SVG icon pill, custom search box with icon and keyboard hint).
- Added a home page with a hero section, short library description, and a link to the playground. Supported document types are shown as animated logo cards (OpenAPI, AsyncAPI, A2A, MCP, CSN Interop, ORD Overlay), each linking to its section in the Supported docs. Docs are now served under `/docs/` to make room for the home page.
- The Home navbar item is now highlighted only on the root page, not while browsing the docs or playground.
- Rewrote the Supported documentation page into per-format sections, each with a short description and links to the format's website/specification and its renderer.

- **Overlay renderer** for [ORD Overlay](https://open-resource-discovery.org/) 0.1 documents,
  via the published [@open-resource-discovery/overlay-editor](https://www.npmjs.com/package/@open-resource-discovery/overlay-editor)
  package. Auto-detected from documents carrying an `ordOverlay` version string and a
  `patches` array, and dispatched to the new `OverlayRenderer`.
- New public export `OverlayRenderer` (and its `OverlayRendererProps` type), plus a
  tree-shakable `@open-resource-discovery/metadata-renderer/overlay` subpath entry point.
- `overlay` added to the `MetaType` union, the default renderer map, and protocol labels;
  `extractVersion` now reports the `ordOverlay` version for the badge.
- Demo app tab and website Playground example (with an Overlay logo) for the new format.
- Overlay renderer: inline `<code>` elements are now styled with the `--ord-code-fg` and
  `--ord-code-bg` theme tokens (falling back to `--ord-foreground` / `--ord-muted`, then a
  literal), scoped to the renderer instance.

### Fixed

- AsyncAPI: the `PluginSlot` runtime value is now imported from the `@asyncapi/react-component`
  browser build instead of the default (Node) entry. The default entry pulled in the full
  `@asyncapi/parser` tree (`@asyncapi/avro-schema-parser` → `avsc`), which references Node
  builtins (`Buffer`, `crypto`, `util`) and crashed browser consumers with
  `Cannot read properties of undefined (reading 'alloc')`. The Avro parser is no longer bundled,
  removing the need for `crypto`/`stream`/`events` polyfills in consuming apps.
- Home page hero logo now resolves correctly in PR previews and non-root deployments by using `useBaseUrl` instead of a bare relative path.
- OpenAPI renderer: the underlying Scalar component adds a `light-mode`/`dark-mode` class to
  `document.body` and never removes it on unmount, leaking `color-scheme` onto the host page and
  forcing a white background after the renderer was navigated away from. `OpenApiRenderer` now
  strips those classes on unmount so the host page follows its own theme again.
- Playground: the Theme Editor and Options panels no longer lose their state when switching
  between them. They were rendered via a ternary at the same tree position, so opening the other
  panel unmounted the first and reset all its local state; both panels now stay mounted with
  visibility toggled via CSS, preserving the selected theme, custom colors, and Options toggles.
- Overlay renderer: the mobile sidebar footer (shown on narrow layouts) now uses the same
  `--ord-background` / `--ord-muted-foreground` colors as the wide-layout footer and tracks
  the Theme Editor selection, instead of rendering with default light-theme colors.
- AsyncAPI: message- and messageTrait-level custom attributes (`x-*`) are now hidden when
  `customAttributes` is not passed. Previously only document-root attributes were hidden while
  the library's default per-message "Extensions" section still rendered the message-level ones.
- CSN: `@`-annotations are now hidden when `customAttributes` is not passed. Previously the
  library's default annotation rows still rendered even with custom attributes disabled; the
  generated HTML is now post-processed to strip them, leaving names, types, and descriptions intact.
- AsyncAPI: the Examples section now follows the upstream responsive border radius: square below
  the `2xl` breakpoint and themed rounded corners at `2xl` and above.

### Changed

- Playground toolbar extracted into a standalone full-width bar rendered above the resizable panels, so toolbar controls remain visible and consistently positioned regardless of panel size or resize operations
- Toolbar controls (format selector, type selector, Copy, Clear, Theme Editor, Options) lifted out of the editor panel and are now accessible without resizing or scrolling within a panel
- Monaco editor height now fills remaining viewport space via flexbox layout instead of a hardcoded `calc(100vh - ...)` value, improving correctness across different screen sizes and when the toolbar height changes
- Documentation site: the Infima primary/accent color palette (light and dark) now derives from the logo color instead of the default Docusaurus green.
- New demo video
- Indidividual renderers (a2a-editor, mcp-server-card-ui and overlay-editor) upgradet to the versions, using `@open-resource-discovery/ui-components@0.2.0`

## [[1.0.1](https://github.com/open-resource-discovery/metadata-renderer/releases/tag/rel/1.0.1)] - 2026-08-12

### Changed

- `customAttributes` now defaults to **disabled**. Pass
  `{ openapi: [sapOpenApiAttributesConfig], asyncapi: [sapAsyncApiAttributesConfig], csn: [sapCsnAttributesConfig] }`
  to opt in to the SAP preset, or provide your own config. Passing `false` explicitly
  disables all custom-attribute rendering.
- `options.showSAPCustomFields` removed (was deprecated in earlier builds). Use
  `customAttributes` instead.
- `showCustomAttributes` prop removed from `OpenApiRenderer`, `AsyncApiRenderer`, and
  `CsnRenderer` — enabled state is now derived purely from whether `customAttributes` is
  passed.

## [[1.0.0](https://github.com/open-resource-discovery/metadata-renderer/releases/tag/rel/1.0.0)] - 2026-08-07

### Added

- A2A renderer powered by `@open-resource-discovery/a2a-editor` (`AgentCardView`).
- MCP server card renderer powered by `@open-resource-discovery/mcp-server-card-ui`
  (`MCPServerCardView`).
- Theme editor in the playground for live customization of renderer styles.
- Auto-detection badge that displays the detected protocol and version in the playground.
- Rendering custom attributes
    - Generic custom attributes system for the OpenAPI renderer — any vendor extension prefix
      (e.g. `x-acme-*`) can now be configured, not only SAP. Matching attributes are
      auto-discovered from the document; strings, arrays, objects, and links render with
      sensible defaults and auto-generated labels.
    - `options.customAttributes` on `MetadataRendererOptions` — accepts a
      `CustomAttributesOptions` object (`{ openapi: [...] }`) or `false` to disable rendering
      entirely. The `openapi` array supports multiple independent prefix configurations in a
      single document.
    - New public types: `OpenApiCustomAttributesConfig` (`prefixStartsWith`, `documentationUrl`,
      `extensions`), `AttributeDefinition` (discriminated union: `type: 'string' | 'array' |
'object' | 'link'` or a custom `component`), `CustomAttributesOptions`.
    - `sapOpenApiAttributesConfig` — the built-in SAP preset exported as a named constant;
      importable to extend or replace.
    - Documentation: _Custom Attributes_ page covering default behaviour, configuring a custom
      prefix, multiple prefix sets, attribute types, custom React components, and extending the
      SAP preset.
    - Generic custom attributes system for the **AsyncAPI** renderer, mirroring the OpenAPI
      system. Root-level `x-sap-*` fields render via the library's `PluginSlot.INFO` plugin
      (replacing the previous document-mutation workaround), and field discovery covers both
      AsyncAPI v2 and v3 document locations.
    - Generic custom attributes system for the **CSN** renderer. Because
      `@sap/csn-interop-renderer` emits HTML strings (not React components), annotations are
      rendered by post-processing the generated HTML: the output is parsed with `DOMParser`
      and `@Key: <code>value</code>` pairs are replaced with styled attribute rows. Undeclared
      annotation keys are auto-discovered from the document.
    - `customAttributes` prop on `AsyncApiRenderer` and `CsnRenderer` (matching
      `OpenApiRenderer`), plus `asyncapi` and `csn` keys on `CustomAttributesOptions`.
    - New public exports: `AsyncApiCustomAttributesConfig`, `AsyncApiAttributeDefinition`,
      `sapAsyncApiAttributesConfig`; `CsnCustomAttributesConfig`, `CsnAnnotationDefinition`,
      `sapCsnAttributesConfig`.
    - Built-in SAP presets for the new renderers: `sapAsyncApiAttributesConfig` (20 `x-sap-*`
      fields) and `sapCsnAttributesConfig` (38 annotations across the 11 SAP interoperable
      vocabularies). AsyncAPI adds an `AsyncApiStateInfo` component for `x-sap-stateInfo`
      lifecycle badges.
    - CSN renderer: responsive design for tables and custom fields — columns and attribute
      rows adapt to the width available to the renderer (via CSS container queries), stacking
      vertically when space is tight.
    - OpenAPI and AsyncAPI renderers: custom fields are now width-adaptive too — each
      label/value row switches from side-by-side to stacked (label above value) when its
      available width is tight, via CSS container queries, matching the CSN behaviour.
    - `renderers` prop on `MetadataRenderer` — an optional `RendererMap` that controls which
      renderer components are active. When omitted, all five renderers are included (same
      behavior as before). When provided explicitly, bundlers can tree-shake out the renderers
      that are not imported, reducing bundle size.
    - `RendererMap` type — `Partial<Record<MetaType, RendererEntry>>` — exported from the
      main entry.
    - `MetadataRendererOptions` type and optional `options` prop on `MetadataRenderer`:
        - `autoDetect` — set to `false` to disable format auto-detection and require an
          explicit `type` prop (default: `true`).
        - `fallback` — `'error'` (default) shows a styled message for unsupported/disabled
          types; `'raw'` renders the content in a `<pre>` block.
        - `csn`, `asyncapi`, `a2a`, `mcp` — format-specific options passed through to each
          renderer (replaces the old top-level `config` prop for CSN).

### Changed

- Migrated the project from a hybrid web-components + React setup to **React only**. The
  library now ships React components exclusively; the web-components wrapper has been
  removed.
- Removed Nx from the repository — `nx.json`, `project.json`, and all `nx ...`
  scripts/targets are gone. Builds and tests now run directly via `npm`/`vite`/`vitest`.
- CI workflow updated to drop Nx, drop the Playwright container, and run `lint`,
  `typecheck`, `test`, the library build, and the website build directly.
- Overhauled styling across all renderers (OpenAPI, CSN, AsyncAPI, A2A, MCP) for a
  consistent look in both light and dark themes, and to play nicely when embedded in
  external sites (Docusaurus, etc.).
- AsyncAPI dark theme rendering fixed and aligned with the rest of the renderers.
- Scalar (OpenAPI) sidebar and main panel restyled; syntax highlighting improved.
- CSN renderer now isolated inside a Shadow DOM so its styles cannot leak into the host
  page.
- Website CSS layer order aligned so renderer styles no longer override
  Docusaurus/Infima.
- Remove vendor/ tarballs now that packages are published on npm.
- Replace local `ui-components` file dependency with published `a2a-editor` in website.
- Remove `watchLocalDeps` webpack plugin and rolldown shim (no longer needed).
- Regenerate `package-lock` files against the npmjs registry.
- Changes in rendering custom attributes
    - SAP custom attribute rendering now runs through the generic renderer. All existing SAP
      complex components (`extOverview`, `stateInfo`, `extensible`, `deprecatedOperation`,
      `odmEntityName`, `odmSemanticKey`) are preserved inside `sapOpenApiAttributesConfig`.
    - `Attributes.md` removed; its content has been merged into `Custom Attributes.md`.
    - Upgraded `@asyncapi/react-component` from `^2.6.5` to `^3.1.3` to unlock the plugin
      API used by the AsyncAPI custom attributes system.
    - CSN custom-attribute post-processing rewritten from raw-string regex to DOM-based
      extraction (`DOMParser` + node walk), removing the fragile manual entity-unescaping
      step. Link-type annotations now flow through the library's official
      `annotationLinkCallbacks` hook. Handles both element-level (`<td>`) and
      entity/service-level (`<p>`) placements.
    - Restructured OpenAPI custom attributes: `sapAttributes` is now a subfolder of
      `customAttributes`; generic array/object rendering improved.
    - Refreshed appearance of custom fields across the OpenAPI, AsyncAPI, and CSN renderers
      (styling, spacing, documentation links), and applied a consistent font family throughout
      the CSN renderer.
    - OpenAPI and AsyncAPI custom-field styling moved out of inline React style objects into a
      single injected stylesheet per renderer (the `styling.ts` modules are removed); elements
      now carry classNames, which is what makes the container-query responsive layout possible.
- Removed the top-level `config` prop from `MetadataRenderer`. Use `options.csn` instead.
- Theme panel resize handle in the playground is now enabled (was accidentally disabled).

### Fixed

- OpenAPI: schema-level custom attributes are now shown (they are not rendered natively).
- SAP predefined custom attributes corrected to match the specification.
- CSN: array-valued custom fields now render correctly inside entity/service-level rows
  (previously the value was dropped and the list leaked out of its container).
- OpenAPI viewer: ORD sidebar theme tokens now correctly style the Scalar search input —
  background, text color, and border color are applied via the sidebar theme map.
- OpenAPI viewer: sidebar height now respects the container size when embedded in
  Docusaurus or other non-fullscreen layouts by overriding Scalar's
  `--refs-sidebar-height` variable instead of the inner list height.

### Security

- Override `dompurify` to `^3.4.12` to address multiple XSS vulnerabilities (CVE range
  affecting `<=3.4.10`) bundled inside `monaco-editor@0.55.1`.
- Override `serialize-javascript` to `^7.0.3` in the website to address a code injection
  vulnerability (affecting `<=7.0.2`) used by `@docusaurus/bundler`.
- Override `uuid` to `^14.0.1` in the website to address a related Dependabot alert.
- Downgrade direct `monaco-editor` dependency in the website from `^0.55.0` to `^0.53.0`
  to avoid the vulnerable range (`0.54.0-dev-20250909 – 0.56.0-dev-20260211`) that ships
  a vulnerable `dompurify`.
