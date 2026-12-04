---
sidebar_position: 1
---

# Installation

You need a React-based UI project with:

- Node.js (v22.23.5 or later)
- npm (v10 or later) or another node package manager like yarn or pnpm
- React 18 or 19

The library targets Node.js 22.23.5, but its current CSN renderer dependency declares Node.js 24 or later. Installations that enforce dependency engine requirements need Node.js 24 or later until that upstream requirement is resolved.

Install the library:

```bash
npm install @open-resource-discovery/metadata-renderer
```

The library ships its peer dependencies on `react` and `react-dom`. Make sure your project has those installed.
