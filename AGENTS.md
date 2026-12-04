# Node.js runtime policy

- The published library's declared minimum is Node.js 22.23.5. Build and publish npm
  releases on that exact version. Keep library unit tests on that minimum, Node 24,
  and the current stable development runtime.
- Development, regular CI builds, and the website use the latest stable Node.js
  release, pinned as an exact numeric version in the root `.nvmrc`. These CI jobs
  must use `node-version-file: '.nvmrc'`.
- Do not use `node`, `latest`, or `current` aliases with `actions/setup-node`. The
  pinned action can resolve those aliases to prereleases; `check-latest: true` does
  not filter them out.
- Keep the `.nvmrc` Renovate rule on `versioning: "npm"` with
  `ignoreUnstable: true`. This allows stable Current releases before LTS while
  excluding alpha, beta, and release-candidate versions. Protect the library's
  minimum and npm release runtime from automatic version bumps.
- When changing Node selection, check the version resolved by CI against npm and
  website engine requirements. A passing build on an already-installed local Node
  version does not validate GitHub Actions' version resolution.
