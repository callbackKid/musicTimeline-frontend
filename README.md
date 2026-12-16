# Music Timeline Frontend

## Infrastructure as code (planned)

The frontend deploys through Vercel. Deployment headers are versioned in [`vercel.json`](vercel.json); Terraform does not manage production today.

- Start with a local [Terraform lab](https://developer.hashicorp.com/terraform/cli/run) in a sandbox, using the built-in `terraform_data` resource. Practice configuration, plan review, state, and cleanup without creating cloud resources.
- As a second step, use a separate staging workspace or state to provision a disposable resource for the catalog API described in [RAG.md](RAG.md). Keep the current Vercel deployment unchanged until provider coverage and migration have been reviewed.
- When a cloud sandbox is available, version the HCL and provider lock file in Git, review plans in pull requests, use a protected remote state backend, and keep state and credentials out of Git. Apply only to explicitly approved environments.
