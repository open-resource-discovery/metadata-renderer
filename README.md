[![REUSE status](https://api.reuse.software/badge/github.com/open-resource-discovery/metadata-renderer)](https://api.reuse.software/info/github.com/open-resource-discovery/metadata-renderer) [![CI](https://github.com/open-resource-discovery/metadata-renderer/actions/workflows/main.yml/badge.svg?branch=main)](https://github.com/open-resource-discovery/metadata-renderer/actions/workflows/main.yml) [![npm version](https://img.shields.io/npm/v/@open-resource-discovery/metadata-renderer)](https://www.npmjs.com/package/@open-resource-discovery/metadata-renderer)

# Metadata Renderer

React components that render metadata documents of various types consistently.

📖 **Full documentation:** <https://open-resource-discovery.github.io/metadata-renderer/>

👉 **LIVE DEMO** https://open-resource-discovery.github.io/metadata-renderer/playground

![Metadata Renderer](metadata-renderer.gif)

## Supported formats

- [OpenAPI](https://www.openapis.org/) 2.0, 3.0 / 3.1+ (JSON or YAML) — via [Scalar](https://scalar.com/)
- [CSN Interop](https://sap.github.io/csn-interop-specification/) — via [csn-interop-renderer](https://sap.github.io/csn-interop-renderer/)
- [AsyncAPI](https://asyncapi.com/) 2.x / 3.x (JSON or YAML) — via [@asyncapi/react-component](https://github.com/asyncapi/asyncapi-react)
- [A2A Agent Cards](https://a2a-protocol.org/latest/specification/) — via [@open-resource-discovery/a2a-editor](https://www.npmjs.com/package/@open-resource-discovery/a2a-editor)
- [MCP Server Cards](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2127) — via [@open-resource-discovery/mcp-server-card-ui](https://www.npmjs.com/package/@open-resource-discovery/mcp-server-card-ui)
- [ORD Overlay](https://open-resource-discovery.org/) — via [@open-resource-discovery/overlay-editor](https://www.npmjs.com/package/@open-resource-discovery/overlay-editor)

More formats will be added over time. See the [Support](https://open-resource-discovery.github.io/metadata-renderer/docs/Supported) page for the current list.

## Install

Requires Node.js ≥ 22.23.5, npm ≥ 10, and React 18 or 19.

The current `@sap/csn-interop-renderer@0.5.0` dependency and its pinned `@sap/csn-interop-specification@1.2.4` declare Node.js ≥ 24. Strict dependency-engine installation therefore still requires Node 24 or later. Full alignment with the library's Node 22.23.5 target needs an upstream release that supports that version while retaining the current renderer's features and security fixes.

```bash
npm install @open-resource-discovery/metadata-renderer
```

## Usage

The default `MetadataRenderer` auto-detects the format from the input string and dispatches to the appropriate renderer.

```tsx
import { MetadataRenderer } from '@open-resource-discovery/metadata-renderer';
import '@open-resource-discovery/metadata-renderer/styles';

export function MyView({ file }: { file: string }) {
    return <MetadataRenderer content={file} />;
}
```

The `styles` import is side-effecting and must appear once in your application entry file.

### Protocol-specific renderers

If you already know the format, import only the renderer you need — the rest stays out of your bundle:

```tsx
import { OpenApiRenderer } from '@open-resource-discovery/metadata-renderer/openapi';
import { CsnRenderer } from '@open-resource-discovery/metadata-renderer/csn';
import { AsyncApiRenderer } from '@open-resource-discovery/metadata-renderer/asyncapi';
import { A2ARenderer } from '@open-resource-discovery/metadata-renderer/a2a';
import { McpRenderer } from '@open-resource-discovery/metadata-renderer/mcp';
```

### Theming

Pass a `theme` prop to override the default color tokens. Use the `createTheme` helper for a type-safe camelCase API:

```tsx
import { MetadataRenderer, createTheme } from '@open-resource-discovery/metadata-renderer';

const theme = createTheme({
    primary: '#0098ff',
    background: '#1e1e1e',
    foreground: '#d4d4d4',
});

<MetadataRenderer content={file} className="dark" theme={theme} />;
```

See the [Usage guide](https://open-resource-discovery.github.io/metadata-renderer/docs/Usage) for the full prop reference and theming tokens.

> **Maintainers:** to change how each renderer is styled internally (native library output and this project's custom components), see [STYLING.md](STYLING.md).

## Development

Use the latest stable Node.js release for development, regular CI builds, and the website. The `.nvmrc` pins that release (`nvm install && nvm use`), and CI reads the same file. Renovate updates the pin while excluding prereleases. Avoid the `node`, `latest`, and `current` aliases in `actions/setup-node`, which can resolve to alpha releases. The npm release job builds and publishes on a stable release within the library's lowest supported Node.js major, currently 22.24.0. Repository development requires npm ≥ 11.20.0 for the dependency installation policy.

The library's consumer compatibility target is Node.js ≥ 22.23.5. CI runs the library unit tests on a stable Node 22 release (currently 22.24.0), the Node 24 line, and the latest stable Node.js release.

```bash
npm run dev              # Vite dev server (demo app)
npm run build            # Build library to dist/
npm test                 # Run unit tests
npm run typecheck        # TypeScript check
npm run website:start    # Start the Docusaurus docs site locally
npm run test:playground  # Build the website and run its browser regression tests
```

See [the playground test guide](website/tests/playground/README.md) for browser installation and focused test runs.

## Contributing

Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details on how to contribute to this project.

## License

Please see our [LICENSE](LICENSE) for copyright and license information. Detailed information including third-party components and their licensing/copyright information is available [via the REUSE tool](https://api.reuse.software/info/github.com/open-resource-discovery/metadata-renderer).
