# Music Timeline Frontend

## Local development

Use the Node version in `.nvmrc` and Yarn Classic. Run `yarn dev` for the local app, `yarn verify` for static checks and `yarn build` for a production build.

`yarn perf:budget` builds in memory. It counts the gzipped JavaScript and CSS for a fresh visit to each archive, including the shell and each shared import once. It excludes fonts, HTML and subsequent navigation. The initial limits in [archiveBudget.mjs](build-tools/archiveBudget.mjs) allow roughly 5–10% growth over the split build. Review new static imports before increasing a limit.

## Dependency audit

The [dependency audit](.github/workflows/dependency-audit.yml) runs on pull requests, pushes to `main` and Mondays at 06:17 UTC. You can also start it manually in GitHub Actions. It installs the locked versions with package scripts disabled, then runs `yarn audit` with Yarn Classic.

Run `yarn audit` locally to review advisories. If the job fails, check whether the log lists affected packages or reports an installation or registry error. [Dependabot](.github/dependabot.yml) proposes dependency updates separately.

## Agent setup

The project skills live in `.agents/skills/`. Use `code-review` for a diff, `security-review` for frontend security and `global-audit` for a broader report.

Codex reads [hooks.json](.codex/hooks.json). Review the commands and shared scripts before trusting the hooks in Codex. The hooks use Bash, Git, jq, realpath and the project's local tools. They provide a session briefing, flag common unsafe commands and private paths, format patched files and typecheck pending TypeScript changes at the end of a turn. Shell edits do not trigger the patch formatter. These checks are best effort and depend on the client's tool events.

## Hosting

[vercel.json](vercel.json) reserves `/assets/` for content-hashed Vite output with a one-year immutable cache. Keep files with stable names out of that directory. The root, HTML entry, Academic deep links and theme bootstrap require revalidation. The content security policy disallows form submissions, framing and base URL overrides. Review these settings before adding forms, embeds or external resources.

## Sharing Academic pieces

Open a piece to get a direct URL, or choose **Copy link** next to its title in the composer dossier. For example:
`/academic/early-modernism/alexander-scriabin/scriabin-prometheus`.

Reloading or opening the link in a new tab restores the dossier and highlights the work. In Branches view it also expands the matching movement and composer. URLs use stable catalog IDs rather than display titles.

## Infrastructure as code (planned)

The frontend deploys through Vercel. Deployment headers are versioned in [`vercel.json`](vercel.json); Terraform does not manage production today.

- Start with a local [Terraform lab](https://developer.hashicorp.com/terraform/cli/run) in a sandbox, using the built-in `terraform_data` resource. Practice configuration, plan review, state, and cleanup without creating cloud resources.
- As a second step, use a separate staging workspace or state to provision a disposable resource for the catalog API described in [RAG.md](RAG.md). Keep the current Vercel deployment unchanged until provider coverage and migration have been reviewed.
- When a cloud sandbox is available, version the HCL and provider lock file in Git, review plans in pull requests, use a protected remote state backend, and keep state and credentials out of Git. Apply only to explicitly approved environments.
