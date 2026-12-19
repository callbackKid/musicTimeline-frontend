# Music Timeline Frontend

## Local development

Use the Node version in `.nvmrc` and Yarn Classic. Run `yarn dev` for the local app, `yarn verify` for static checks and `yarn build` for a production build.

`yarn perf:budget` builds in memory. It counts the gzipped JavaScript and CSS for a fresh visit to each archive, including the shell and each shared import once. It excludes fonts, HTML and subsequent navigation. The initial limits in [archiveBudget.mjs](build-tools/archiveBudget.mjs) allow roughly 5–10% growth over the split build. Review new static imports before increasing a limit.

## Sharing Academic pieces

Open a piece to get a direct URL, or choose **Copy link** next to its title in the composer dossier. For example:
`/academic/early-modernism/alexander-scriabin/scriabin-prometheus`.

Reloading or opening the link in a new tab restores the dossier and highlights the work. In Branches view it also expands the matching movement and composer. URLs use stable catalog IDs rather than display titles.

## Infrastructure as code (planned)

The frontend deploys through Vercel. Deployment headers are versioned in [`vercel.json`](vercel.json); Terraform does not manage production today.

- Start with a local [Terraform lab](https://developer.hashicorp.com/terraform/cli/run) in a sandbox, using the built-in `terraform_data` resource. Practice configuration, plan review, state, and cleanup without creating cloud resources.
- As a second step, use a separate staging workspace or state to provision a disposable resource for the catalog API described in [RAG.md](RAG.md). Keep the current Vercel deployment unchanged until provider coverage and migration have been reviewed.
- When a cloud sandbox is available, version the HCL and provider lock file in Git, review plans in pull requests, use a protected remote state backend, and keep state and credentials out of Git. Apply only to explicitly approved environments.
