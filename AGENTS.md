# Node.js runtime policy

- The published library's lowest supported Node.js major is 22. Build and publish npm
  releases on a supported stable release within that major, allowing minor and patch
  updates. Keep library unit tests on that major, Node 24, and the current stable
  development runtime; do not require a historical exact patch version.
- Development, regular CI builds, and the website use the latest stable Node.js
  release, pinned as an exact numeric version in the root `.nvmrc`. These CI jobs
  must use `node-version-file: '.nvmrc'`.
- Do not use `node`, `latest`, or `current` aliases with `actions/setup-node`. The
  pinned action can resolve those aliases to prereleases; `check-latest: true` does
  not filter them out.
- Keep the `.nvmrc` Renovate rule on `versioning: "npm"` with
  `ignoreUnstable: true`. This allows stable Current releases before LTS while
  excluding alpha, beta, and release-candidate versions. Protect the library's lowest
  supported major and npm release runtime from automatic major upgrades, while allowing
  stable minor and patch updates within the supported major.
- When changing Node selection, check the version resolved by CI against npm and
  website engine requirements. A passing build on an already-installed local Node
  version does not validate GitHub Actions' version resolution.
