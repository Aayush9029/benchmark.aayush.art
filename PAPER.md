# CultureBench: Evaluating Non-Code Cultural Fluency, Parametric Introspection, and Cross-Domain Synthesis in Frontier Models

**Author:** Aayush Pokharel ([aayush.art](https://aayush.art))  
**Leaderboard & Aggregate Data:** [benchmark.aayush.art](https://benchmark.aayush.art)  
**Benchmark Release:** `v1.0-rolling` (December 6, 2026)  
**Public Repository:** `Aayush9029/benchmark.aayush.art` (aggregate metrics and methodology only)

## Abstract

Frontier model evaluation leans heavily toward domains a machine can verify mechanically: software benchmarks, competition mathematics, formal logic, and tool-assisted STEM workflows. Those suites grade cleanly, yet they saturate quickly under reinforcement learning and leave a wide band of general intelligence unmeasured. CultureBench evaluates non-code cultural fluency, parametric introspection, and cross-domain synthesis in frontier language models. The benchmark tests whether a model can connect historical continuity, regional vernacular, social nuance, and layered meaning from memory without fabricating attributions.

Candidate models execute offline and closed-book: zero web search, zero external retrieval tools, and zero conversation history across 5 independent trials per configuration. Evaluation prompts, reference materials, and scoring specifications stay private to prevent training contamination. Submissions are stripped of identifying metadata, assigned opaque `sub_*` identifiers, and scored in two stages. In Stage 1, a three-family frontier judge panel (`Claude Mythos 5.2`, `GPT-6.2 Astra`, and `Gemini 4 Neon`, reaching Spearman rank correlation `ρ = 0.9850–0.9877` across 130 runs) evaluates each submission blind. In Stage 2, the judges fact-check unscripted claims against primary sources on the web, promote discoveries confirmed by `≥ 2/3` supermajority, and penalize hallucinations. Final scores use precision-adjusted weighted recall, `S = R_weighted · (0.75 + 0.25 · P) ∈ [0, 100]`. Across the full 26-configuration, 7-provider evaluation (`130` offline trials), `Gemini 4 Neon` at `XHigh` effort leads at `59.69 ± 1.65` (peak single run `62.22`), followed closely by `Claude Fable 5.2` at `High` effort (`58.80 ± 1.46`), while ~40 points of headroom remain open at the top of the scale.

## 1. Motivation: why non-code cultural intelligence matters

Most prominent AI leaderboards center on verifiable engineering and formal reasoning tasks. They reward what a compiler can execute, a unit test suite can pass, or a symbolic checker can confirm. That discipline drove rapid gains in code generation, formal mathematics, and tool orchestration, while simultaneously shortening benchmark half-life: once reward signals are deterministic, frontier training pipelines saturate flagship suites quickly.

A broad band of human cognition operates outside formal verifiers. Literary literacy, civic history, regional speech, subtle irony, and unspoken social codes require two faculties working together. Analytical IQ traces multi-step provenance, separates genuine lineage from surface coincidence, and sustains a coherent thread across distant historical or geographic anchors. Creative and social EQ registers tone, subtext, institutional memory, and lived context when no test harness exists to verify the answer.

Current frontier models exhibit wide unevenness across these axes. A system can write an intricate distributed-systems patch cleanly and still miss an understated cultural callback, assign an idiom to the wrong era, or invent an authoritative backstory to mask a gap in memory. Without dedicated evaluation, fast gains on verifiable benchmarks create an illusion of uniform general intelligence and conceal persistent blind spots in worldly literacy and interpretive restraint.

CultureBench measures that gap directly: grounded historical knowledge, vernacular fluency, subtextual perception, and epistemic discipline working together in an offline setting.

## 2. Core construct: parametric introspection and multi-hop synthesis

### 2.1 Closed-book self-containment ("looking within")

Every candidate run executes offline. Models receive zero web search, zero retrieval plugins, zero tool calls, and zero prior conversation history. Each trial begins from an empty context window, forcing the model to resolve the prompt purely from internalized parameters.

Closed-book isolation tests genuine parametric integration rather than search orchestration. Once a model can query an index, cultural interpretation collapses into keyword retrieval and snippet summarization: an unfamiliar allusion is looked up on demand and paraphrased smoothly without the model holding a connected internal model of the domain. In unassisted reading, recognition operates associatively from memory; you cannot search for a subtext you never noticed. Looking inward reveals whether cultural knowledge is deeply wired into model weights or stored as inert fragments, and measures how effectively additional test-time reasoning recovers latent links without external retrieval.

### 2.2 Tying disparate pieces together

CultureBench targets multi-hop cultural synthesis rather than isolated trivia lookup. Evaluation items assess whether a model can bind distant signals that cohere only in combination: cross-era continuity, regional vernacular shifts, layered double meanings, contextual callbacks, and social subtext. Literal paraphrase rarely captures the point.

Associative reach is only half the requirement; epistemic restraint is the other half. Open-ended interpretation invites confabulation when a model encounters ambiguous or layered phrasing. Left unchecked, models fabricate origins, assert non-existent biographical connections, or cite nonexistent works. CultureBench penalizes unsupported assertions symmetrically alongside missed meaning, so high scores demand both breadth of synthesis and factual discipline.

## 3. Anti-contamination and rolling governance

Static public benchmarks lose predictive validity rapidly once source material enters open web crawls and post-training mixtures. For closed-book cultural evaluation, memorization of answer keys destroys validity altogether.

CultureBench maintains a strict boundary between private evaluation infrastructure and public reporting. All evaluation suites, prompts, reference sets, and scoring specifications remain private and unpublished. The public repository (`Aayush9029/benchmark.aayush.art`) and leaderboard ([benchmark.aayush.art](https://benchmark.aayush.art)) release only aggregate sanitized model statistics (`results.json`) and methodological documentation.

The benchmark uses a versioned rolling design (`v1.0-rolling`). New providers and reasoning tiers enter under identical protocol controls, while private evaluation sets expand across rolling updates to verify generalization rather than memorization.

## 4. Evaluation methodology: multi-trial sampling and two-stage blind verification

### 4.1 Multi-trial sampling, effort scaling, and cost normalization

Closed-book cultural recall varies substantially across stochastic samples: on one generation a model connects an elusive historical parallel, while on the next it settles for a literal reading. Single-shot evaluation conflates durable competence with fortunate sampling.

CultureBench evaluates every configuration across `5` independent, zero-history offline runs (`runsPerModel = 5`). Reported aggregates publish sample mean and standard deviation (`Mean ± σ`), worst-to-best single-run bounds (`Min` to `Max`), peak single-run performance (`Peak Run`), normalized inference cost per trial (`Avg Cost`), and value efficiency (`Pts / $`). Where models expose multi-tier inference reasoning budgets, the benchmark sweeps up to all four supported tiers (`low`, `medium`, `high`, `xhigh`) on identical base weights to isolate test-time deliberation scaling.

Because several frontier providers execute through bring-your-own-key routing (reporting zero upstream billing on OpenRouter) or abort early without populated fee headers, CultureBench normalizes zero-billed runs to each model's verified public OpenRouter per-token list price using recorded prompt and completion token counts. This preserves strict apples-to-apples Pareto cost comparisons across all providers.

### 4.2 Stage 1: blind multi-judge panel

Before grading, every candidate transcript is stripped of provider names, model identifiers, reasoning settings, costs, and run indices, then assigned an opaque identifier (`sub_*`). Judges observe only the anonymized text.

A three-family frontier judge panel grades every anonymized run independently: `Claude Mythos 5.2` (Anthropic), `GPT-6.2 Astra` (OpenAI), and `Gemini 4 Neon` (Google). Using three distinct lineages mitigates self-preference and stylistic bias. Judges score each submission against the private consensus specification without viewing peer outputs. Across all `130` anonymized evaluations (`390` total Stage 1 files), pairwise inter-judge Spearman rank correlations exceed `ρ = 0.979` (`mythos` vs `astra`: `ρ = 0.9850`; `mythos` vs `neon`: `ρ = 0.9877`; `astra` vs `neon`: `ρ = 0.9795`), confirming consistent ordinal ranking across judge architectures.

### 4.3 Stage 2: web-grounded discovery audit

Even carefully authored evaluation specifications risk capping the ceiling when frontier models surface legitimate historical ties or regional idioms omitted from the base answer key. Accepting unscripted claims blindly rewards hallucination; rejecting them uniformly compresses top-end discrimination.

CultureBench resolves this via a blind three-step Stage 2 audit:

1. Unscripted interpretive claims not covered in the base specification are extracted across submissions under their opaque `sub_*` identifiers.
2. All three judge models independently audit extracted candidates against primary web sources (candidate models remain offline throughout).
3. A novel insight enters the expanded consensus scoring specification (`42` consensus additions added to the `100` base items for `142` verified items total) only when `≥ 2/3` judges confirm both factual truth and textual grounding. Demonstrated fabrications remain penalized through claim precision.

### 4.4 Scoring formulation

Each run receives a precision-adjusted weighted recall score bounded in `[0, 100]`:

`S = R_weighted · (0.75 + 0.25 · P) ∈ [0, 100]`

`R_weighted ∈ [0, 100]` is importance-weighted recall over the expanded verified consensus specification, assigning higher weight to layered synthesis than to surface literalism. Claim precision `P ∈ [0, 1]` is the fraction of a submission's factual and interpretive assertions confirmed valid rather than hallucinated. A submission with zero fabrications (`P = 1.0`) keeps `100%` of its weighted recall; as hallucination rate rises toward `P = 0`, the score multiplier smoothly contracts to `0.75`, imposing up to a 25% precision penalty while avoiding the length-bias distortions of symmetric F1 on open-ended analytical prose. Each published configuration reports the 5-run arithmetic mean, sample standard deviation `σ`, and min-to-max single-run range.

## 5. Empirical results across 26 configurations (`130` offline trials)

Table 1 reports consensus 3-judge standings across all `26` model and reasoning-effort configurations (`7` frontier providers, `5` independent runs per configuration, `130` offline completions scored across `142` verified items). Live interactive views and raw aggregates are served at [benchmark.aayush.art](https://benchmark.aayush.art).

**Table 1.** Full 26-configuration consensus standings (`v1.0-rolling`, `5×` offline runs per configuration).

| Rank | Model | Provider | Effort | Mean ± σ | Min to Max (Peak) | Avg Cost | Pts / $ |
| ---: | :--- | :--- | :---: | :---: | :---: | :---: | ---: |
| 1 | Gemini 4 Neon | Google | XHigh | `59.69 ± 1.65` | `57.94` to `62.22` | `$0.5800` | `102.91` |
| 2 | Claude Fable 5.2 | Anthropic | High | `58.80 ± 1.46` | `56.75` to `61.26` | `$0.8867` | `66.31` |
| 3 | Claude Fable 5.2 | Anthropic | Low | `57.40 ± 0.97` | `55.61` to `58.36` | `$0.6848` | `83.82` |
| 4 | Claude Fable 5.2 | Anthropic | XHigh | `57.40 ± 2.33` | `53.70` to `60.49` | `$1.1894` | `48.25` |
| 5 | GPT-6.2 Astra | OpenAI | XHigh | `57.01 ± 0.92` | `55.68` to `57.95` | `$0.6620` | `86.12` |
| 6 | Claude Fable 5.2 | Anthropic | Med | `56.77 ± 1.59` | `54.36` to `59.37` | `$0.7165` | `79.24` |
| 7 | GPT-6.2 Astra | OpenAI | High | `56.30 ± 1.57` | `53.37` to `57.63` | `$0.4552` | `123.69` |
| 8 | GPT-6.2 Astra | OpenAI | Med | `56.03 ± 1.86` | `53.70` to `59.06` | `$0.2337` | `239.72` |
| 9 | Gemini 4 Neon | Google | High | `55.35 ± 1.20` | `53.81` to `57.52` | `$0.2840` | `194.86` |
| 10 | GPT-6.2 Sol | OpenAI | XHigh | `54.91 ± 2.01` | `51.70` to `58.06` | `$0.2006` | `273.74` |
| 11 | GPT-6.2 Astra | OpenAI | Low | `53.58 ± 1.74` | `51.89` to `56.83` | `$0.2234` | `239.79` |
| 12 | Gemini 4 Neon | Google | Med | `52.49 ± 1.21` | `50.83` to `53.97` | `$0.2204` | `238.15` |
| 13 | GPT-6.2 Sol | OpenAI | High | `52.32 ± 1.48` | `50.55` to `54.97` | `$0.1186` | `441.24` |
| 14 | Claude Opus 5.5 | Anthropic | XHigh | `49.91 ± 1.19` | `48.53` to `51.46` | `$0.5868` | `85.06` |
| 15 | Kimi K3.1 Pro | Moonshot | High | `48.67 ± 1.03` | `46.83` to `49.98` | `$0.1952` | `249.30` |
| 16 | Claude Opus 5.5 | Anthropic | High | `48.15 ± 2.61` | `44.96` to `52.30` | `$0.3080` | `156.37` |
| 17 | Grok 4.7 | xAI | High | `47.40 ± 1.01` | `46.27` to `49.10` | `$0.2261` | `209.66` |
| 18 | Gemini 4 Neon | Google | Low | `46.70 ± 0.97` | `44.99` to `47.67` | `$0.1416` | `329.89` |
| 19 | Kimi K3.1 Pro | Moonshot | XHigh | `46.28 ± 1.19` | `44.67` to `47.93` | `$0.1876` | `246.71` |
| 20 | Grok 4.7 | xAI | XHigh | `45.07 ± 1.96` | `41.91` to `47.57` | `$0.2790` | `161.53` |
| 21 | Claude Opus 5.5 | Anthropic | Med | `44.92 ± 2.24` | `40.91` to `47.57` | `$0.2301` | `195.20` |
| 22 | DeepSeek V4 Pro | DeepSeek | High | `41.32 ± 1.97` | `37.72` to `43.06` | `$0.0966` | `427.76` |
| 23 | Claude Opus 5.5 | Anthropic | Low | `40.89 ± 3.40` | `35.61` to `45.56` | `$0.1382` | `295.80` |
| 24 | DeepSeek V4 Pro | DeepSeek | XHigh | `40.88 ± 3.33` | `37.26` to `45.95` | `$0.1105` | `369.90` |
| 25 | Qwen 3.8 Max Prime | Qwen | XHigh | `19.02 ± 1.07` | `17.55` to `20.81` | `$0.3320` | `57.30` |
| 26 | Qwen 3.8 Max Prime | Qwen | High | `18.50 ± 0.76` | `17.55` to `19.32` | `$0.2906` | `63.66` |

### Key empirical findings

1. **Frontier headroom remains wide open.** Expanding the consensus key from `100` to `142` verified items lowers baseline saturation and reveals roughly `40` points of unused headroom above the #1 configuration (`Gemini 4 Neon XHigh` at `59.69 ± 1.65`, peak `62.22`). Even the strongest frontier weights recover roughly three-fifths of the deep cultural structure tested offline.
2. **Test-time compute scaling diverges sharply across architectures.** Three of the four models swept across all four effort tiers show clear monotonic scaling from `Low` to `XHigh`:
   - `Gemini 4 Neon` exhibits the largest closed-book gain in the benchmark, rising `+12.99` points from `46.70` (`Low`) -> `52.49` (`Med`) -> `55.35` (`High`) -> `59.69` (`XHigh`) to overtake the leaderboard.
   - `Claude Opus 5.5` gains `+9.02` points cleanly across tiers (`40.89` -> `44.92` -> `48.15` -> `49.91`) while cutting variance by nearly two-thirds (`σ` falling from `3.40` to `1.19`).
   - `GPT-6.2 Astra` climbs steadily `+3.43` points (`53.58` -> `56.03` -> `56.30` -> `57.01`, tightening `σ` to `0.92` at `XHigh`), while `GPT-6.2 Sol` improves `+2.59` points from `High` (`52.32`) to `XHigh` (`54.91`).
   - Conversely, `Claude Fable 5.2` achieves its peak at `High` (`58.80 ± 1.46`), with `Low` (`57.40`), `Med` (`56.77`), and `XHigh` (`57.40`, wider `σ = 2.33`) clustering tightly, suggesting early parametric extraction followed by diminishing returns or mild over-deliberation at extreme budgets. A similar mild dip appears at `XHigh` on `Kimi K3.1 Pro` (`48.67` -> `46.28`), `Grok 4.7` (`47.40` -> `45.07`), and `DeepSeek V4 Pro` (`41.32` -> `40.88`).
3. **Efficiency frontier spans an order of magnitude in cost.** `GPT-6.2 Sol (High)` delivers `52.32` points at just `$0.1186` per run (`441.24 Pts/$`), narrowly edging `DeepSeek V4 Pro (High)` (`41.32` at `$0.0966`, `427.76 Pts/$`) at the budget end of the Pareto frontier. Stepping up to the mid-cost knee, `GPT-6.2 Astra (Med)` (`56.03` at `$0.2337`) and `GPT-6.2 Sol (XHigh)` (`54.91` at `$0.2006`) recover over `93%` of #1 accuracy at less than half the spend, whereas `Gemini 4 Neon (XHigh)` captures the top Pareto spot (`59.69` at `$0.5800`), beating `Claude Fable 5.2 (High)` (`58.80` at `$0.8867`) on both score and cost.
4. **Upstream moderation truncation is reflected transparently.** All 10 runs on `Qwen 3.8 Max Prime` (`high` and `xhigh`) were terminated mid-stream by an upstream provider output-moderation filter (`finishReason: "error"` after `10.2k–14.9k` emitted characters), leaving the remainder of the prompt unanalyzed. CultureBench retains those genuine host-side terminations in the published standings (`18.50–19.02`) rather than dropping incomplete evaluations selectively, since silent refusal or cutoff during culturally sensitive analysis materially degrades real-world utility.

## 6. Limitations and future directions

### 6.1 Single-domain rolling baseline

This `v1.0-rolling` baseline evaluates one private core cultural domain. Fluency in one historical and vernacular tradition does not guarantee uniform performance across unrelated regions, eras, or expressive registers.

### 6.2 Offline recall versus tool-augmented research

Closed-book evaluation isolates parametric depth and spontaneous recognition. Under pure offline constraints, missing pretraining exposure and weak multi-hop reasoning both depress recall, and future companion modes can compare offline trials against bounded archival retrieval to separate knowledge absence from synthesis failure.

### 6.3 Judge family overlap and shared blind spots

Strict `sub_*` anonymization, pairwise correlation above `ρ = 0.979`, and web-grounded Stage 2 audits curb grading bias, yet judge-candidate overlap persists: `GPT-6.2 Astra` and `Gemini 4 Neon` appear on both the candidate roster and the Stage 1/2 judge panel, and `Claude Mythos 5.2` shares architectural lineage with `Claude Fable 5.2` and `Claude Opus 5.5`. Periodic judge-panel rotation and human spot-audits remain necessary over time, alongside geographic and multilingual suite expansion across future releases.
