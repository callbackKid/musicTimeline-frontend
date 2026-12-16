# RAG implementation plan: Music Timeline

**Status:** Proposed. This plan changes neither the catalog nor the timeline behavior.

## Goal and first release

Add **Ask the timeline** to the Academic archive. A listener can ask how two movements are linked, get a source-backed explanation and highlight the actual path on the timeline. Next, support discovery questions such as “Show works that explore timbre after 1970.” Keep existing filters, browsing and archive behavior available even when the assistant is disabled. Jazz can follow after Academic, using its own release, artist and genre schema.

The React + TypeScript + Vite app already has an academic catalog and lineage under `src/entities/academic-movements/`, with an SVG branch graph in `src/pages/academic-music/`. Use those structured records for names, dates and links. Claude explains retrieved evidence; it does not decide where nodes are placed or add historical relationships.

## Tools and responsibilities

| Layer                    | First release                                                                              | Add when justified                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Catalog export           | TypeScript, existing catalog IDs and directed lineage, a versioned server-side snapshot    | Postgres for a shared index if the catalog grows                                                   |
| Entity and path lookup   | Unicode-normalized alias map, typed adjacency list, breadth-first search                   | `graphology` and `graphology-shortest-path` for broader graph queries                              |
| Search over descriptions | Deterministic metadata lookup; no embeddings for date or link queries                      | Postgres FTS + `pgvector` in Supabase; multilingual Cohere Embed, RRF, then optional Cohere Rerank |
| API and generation       | TypeScript server endpoint, Zod, Anthropic Messages API using server-side `fetch`          | `ai` and `@ai-sdk/anthropic` for streaming                                                         |
| UI and verification      | Existing React/SVG graph, repo verification and headless Playwright when running UI checks | Vitest graph fixtures if a runner is needed; Promptfoo on a fixed retrieval and answer set         |

A small TypeScript graph already meets the MVP's needs. No Neo4j, separate vector database, Python service or agent orchestration is required. For hosting, use a small server function alongside the existing Vite frontend if supported by its deployment, otherwise a separate API service. Do not put an Anthropic key in a `VITE_*` variable or import provider code into the browser bundle.

## Catalog and evidence model

- Export stable IDs for movements, composers, works and links. Preserve canonical names, aliases and transliterations, archive, record type, style start year, work composition year, verified publication year, link direction/type, and applicable source URLs. Keep catalog-only dates distinct from verified publication years and leave unknown dates unknown. Use canonical IDs rather than layout positions.
- Keep one source of truth: export the same lineage data the graph uses, with distinguishable relation types. Do not turn a membership relation (composer belongs to a movement) into a historical influence. Do not reverse a link to fit an answer. Identify which links are eligible for historical path queries and explicitly handle any data/visualization disagreements. Validate IDs, graph edges, dates and source URLs when building the snapshot; flag inconsistencies for review rather than silently rewriting chronology.
- Evidence records carry a catalog snapshot version, source kind (catalog entry, curated note, or verified external source), evidence ID and optional external citation. An internal catalog link must not be presented as an independently verified historical source. Index only curated descriptions or material the project can reuse; no automatic scraping is needed.

## Request flow and UI

1. **Resolve the names.** Normalize Unicode, punctuation and accent variants for lookup while displaying canonical spelling. Resolve exact names and aliases first and confirm ambiguities instead of silently choosing a composer or movement. A model may extract typed candidate names and filters from a free-form question, but only the server resolves them to trusted IDs. It cannot execute arbitrary queries or supply graph edges.
2. **Route by question type.** A date or fact question reads typed catalog fields; a relation question traverses directed, allowed edges with caps on depth and output size. Constrain time and edge type in code. A discovery question searches description evidence with archive and year filters. When a verified path is unavailable, say “No documented path in this catalog,” not “These styles are unrelated.”
3. **Add semantic discovery later.** Use Postgres full-text search for exact wording and `pgvector` for meaning, with matching multilingual embeddings for query and source text. Compare either search alone to hybrid RRF on curated questions. Only add Cohere Rerank if the correct descriptions are often among the candidates but rarely near the top. Exact dates/links always come from structured records, not a similarity score.
4. **Proposed `POST /api/ask-catalog`.** Validate `{ question, archive, locale }`; return `{ status, answer, citations, nodeIds, edgeIds, catalogVersion }`. Resolve citations server-side. Node and edge IDs come from the verified path, never from the generated text. Treat retrieved descriptions as data. Normalize output and reject invented references; if Claude is unavailable, the endpoint can still return a deterministic path or matching records. Apply input/context budgets, timeouts and rate limits.
5. **Show evidence, not just a chat bubble.** Add a side panel with cited records and a “Show on timeline” action. Highlight the returned path through existing graph state. Preserve timeline chronology, zoom, scroll position, reduced-motion support and the existing sidebar. Do not silently expand every matched branch. If a returned link cannot be displayed in the graph, explain the difference rather than drawing a substitute. Keep normal search and filters working when the feature is off.

## Implementation order and release gates

1. **Snapshot and deterministic path:** implement alias lookup and typed path retrieval before adding Claude. Verify a dated relation, an ambiguous name, a missing path, mixed edge types, a cycle and a reversed chronological fixture. Version and rebuild the snapshot together with catalog changes.
2. **Grounded answer and graph UI:** add cited explanations, clear abstention and path highlighting behind a feature flag. Verify every returned path respects allowed directions and all citations refer to retrieved records. Use headless Playwright for desktop and 390 px; never bring a browser to the foreground. Check expansion, scrolling, zoom and keyboard navigation. Run `yarn verify` and the build before rollout.
3. **Discovery search comparison:** make a 20–30 question fixture set across names, dates, indirect paths, thematic discovery and legitimate no-answer cases. Record entity resolution accuracy, path validity, Recall@5, citation validity, correct abstentions, p95 latency and cost. Use Promptfoo and manually reviewed examples. Target zero invented edges, publication years or source IDs on the release fixture set. Keep the simpler retriever if hybrid/reranking does not improve useful results.
4. **Pilot and operations:** release Academic only. Keep feature flag and usage caps, and log request type, catalog version, timings, token usage and failures without storing raw questions by default. Support rollback to the previous UI or snapshot. Extend to Jazz with separate fixtures for artist aliases, release-vs-recording year and factual source links.

## References

- [Graphology: standard library](https://graphology.github.io/standard-library/)
- [Supabase: hybrid search](https://supabase.com/docs/guides/ai/hybrid-search)
- [Cohere: multilingual semantic search](https://docs.cohere.com/v2/docs/semantic-search-with-cohere)
- [Cohere: reranking](https://docs.cohere.com/v2/docs/rerank-overview)
- [Vercel AI SDK: Anthropic](https://ai-sdk.dev/providers/ai-sdk-providers/anthropic)
- [Promptfoo: evaluating RAG](https://www.promptfoo.dev/docs/guides/evaluate-rag/)
