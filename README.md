# benchmark.aayush.art

Public library of benchmark results (`https://benchmark.aayush.art`). The home page lists each benchmark. Each benchmark has its own page at `/<slug>/` and an optional paper at `/<slug>/paper/`.

## Run locally

```bash
bun install
bun run dev
```

## Build & verify no leaks

```bash
bun run build
```

Each paper is generated from `papers/<slug>.md`. The publication check also loads private exclusions from the adjacent private checkout or the file named by `CULTUREBENCH_EXCLUSIONS`.

## Add a benchmark

1. Add an entry to `src/benchmarks/registry.ts`. Set `paper` only if the benchmark has one.
2. Add `src/benchmarks/<slug>/` with its own page component, data, and `main.tsx`. The page layout is free; it does not have to match CultureBench.
3. Add `<slug>/index.html` with the head tags for that benchmark, and add it to `build.rollupOptions.input` in `vite.config.ts`.
4. Put public data in `public/<slug>/`, and the paper source in `papers/<slug>.md`.

## Deploy

```bash
CI=1 WRANGLER_SEND_METRICS=false wrangler pages deploy dist --project-name=benchmark-aayush-art --branch=main
```
