# benchmark.aayush.art

Public leaderboard for **CultureBench** (`https://benchmark.aayush.art`).

## Run locally

```bash
bun install
bun run dev
```

## Build & verify no leaks

```bash
bun run build
```

## Deploy

```bash
CI=1 WRANGLER_SEND_METRICS=false wrangler pages deploy dist --project-name=benchmark-aayush-art --branch=main
```
