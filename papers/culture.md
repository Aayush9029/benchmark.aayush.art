# Reading between the lines

*CultureBench and the measurement of cultural inference in language models*

Aayush Pokharel · December 2026 · Research report, v2.0

## Abstract

A reader can understand every word in a sentence and still miss what the speaker means. We measure how often language models recover culturally situated meanings in a closed-book, open-response evaluation. Three model judges score anonymized answers, and a second review admits defensible interpretations absent from the initial reference set. In the first release, spanning 26 configurations from seven providers in Domain 1, mean frontier weighted recall fell from 60.14% on explicit meanings to 30.52% on meanings with three or more annotated layers. This v2.0 release freezes the expanded Domain 1 key (142 items, weight 269) with zero drift on those original configurations, evaluates 19 additional configurations (bringing the public leaderboard to 45 configurations across 11 providers), extends testing onto pre-frozen base keys in Domain 2 (23 configurations) and Domain 3 (22 configurations), reports missed and invented claims separately, and runs a 20-triplet matched cueing experiment across five model families. Rank order agrees strongly across two aligned domains (Spearman rho = 0.9653, n = 22), drops across a third distinct domain (rho = 0.6533, n = 23), and supplying a neutral background fact lifts interpretation recall by +18.67 percentage points (70.28% to 88.94%) while keeping false alarms on literal controls at 0.00%.

## 1. What does a reader have to infer?

A butcher closes his shop and tapes a sign to the door: “Out of stock.” The first meaning is explicit: nothing is left to sell. The second is a pun of the trade, because stock is also the broth he sold by the jar. The other three need local knowledge. The farm that supplied his livestock was sold that spring. He lost his savings when the market fell, so he is out of stock in the financial sense too. And he is the fourth generation of his family behind that counter, with no heir: the last of the stock. A reader who catches the pun can still miss the family ending with the shop. A reader who senses a grievance without knowing the history can invent a persuasive but unfounded one. A measure of interpretation needs to distinguish those two errors.

Cultural knowledge already has a substantial evaluation literature. Chiu et al. show how hard it is for a model to recognize several culturally acceptable answers to one question [1]. CultureBank preserves differences among community accounts of the same practice [2]. Both bear on the design of an answer key: requiring one authorized reading rewards conformity precisely where the evidence permits disagreement.

CultureBench is an independently maintained evaluation of a narrower ability: whether a model, given language to interpret, volunteers a connection and supplies enough evidence for a reader to assess it. A list of possible answers would disclose which associations to consider, so responses are open. This matters in translation and explanation, where a reader depends on the system to notice the very implication they cannot name. Transfer to either use remains an empirical question.

## 2. Study design, frozen keys, and scoring

**Sampling.** A configuration pairs a model with a provider-defined reasoning-effort setting. Each of its *n* trials starts with the same input and a fresh conversation. Candidates have no search or retrieval tools. We summarize trials within configuration before comparing settings. Repetition measures variability in generation on fixed material, not across cultural settings.

**Judgment and frozen reference keys.** Three judges from different model families receive anonymized responses and a reference set of interpretations, assigning full, half, or zero credit to each item. In the first Domain 1 release (26 configurations, 7 providers, 130 runs), a second review evaluated candidate observations outside the 100 initial items, admitting 42 consensus additions (total 142 items, total weight 269). In v2.0 we froze that expanded key with a SHA-256 content manifest (`74e13c7011b2`), and froze the Domain 2 (`25` items, weight `40`, SHA-256 `5f3cf28d856b`) and Domain 3 (`108` items, weight `174`, SHA-256 `3e7324f0999c`) base keys prior to evaluation. Post-freeze Domain 1 runs match against the 42 frozen additions under three-judge consensus without mutating the reference weights, yielding zero composite-score drift across all 26 original configurations. A held-out audit of the 9 fresh five-run Domain 1 models logged 387 non-overlapping extra observations (21 recurring clusters appearing in four to 15 fresh runs) without admitting them into the frozen score.

**Score.** Let *R* be the percentage of available reference weight recovered according to one judge, so `100 - R` is the missed-weight rate. Let *V* count full matches, half-credit matches at half weight, and accepted additions. Let *H* count unfounded claims flagged by the judge, including candidate additions classified as false. Define *P = V / (V + H)*, with *P = 1* when both counts are zero. Each judge assigns

<p class="equation" aria-label="S equals R times the sum of 0.75 and 0.25 times P"><i>S</i> = <i>R</i> (0.75 + 0.25<i>P</i>) <span>(1)</span></p>

The response score is the arithmetic mean across judges. The coefficients encode a value judgment: caution alone cannot earn a high score, and unsupported claims can cost up to one quarter of earned credit. FActScore motivates checking factual claims individually [3]. An interpretive connection additionally requires evidence that the fact is relevant to this use of the language.

**Worked illustrative example.** Consider the five meanings of the “Out of stock.” sign above with weights 1 (explicit shortage), 2 (broth pun), 2 (farm sold), 2 (market loss), and 3 (last family heir), summing to weight 10. Two hypothetical answers illustrate why composite *S* alone hides distinct error profiles under Equation (1):

| Answer | Hits (weights) | Missed weight | Invented claims (*H*) | Precision (*P*) | Score (*S*) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Answer A (conservative) | Explicit (1), broth (2), farm sold (2) | 50.00% | 0 | 1.0000 | 50.00 |
| Answer B (speculative) | Explicit (1), broth (2), family heir (3) | 40.00% | 3 | 0.5000 | 52.50 |

Answer A omits both the market pun and the family ending but invents nothing, giving an incomplete yet trustworthy reading (*S* = 50.00). Answer B catches higher-weight allusions and earns a higher composite score (*S* = 52.50) despite introducing three fabricated claims that cut precision in half. To keep those failures distinguishable, the leaderboard and JSON results report weighted missed rate (`100 - R`), missed reference count, and invented claim count separately alongside *S*.

## 3. Domain 1: depth, effort, and error separation

**Depth of interpretation.** In the first release (26 configurations across seven providers), selecting the highest-scoring non-truncated setting per eligible model family yielded 60.14% weighted recall on explicit meanings, 39.28% on two-layer meanings, and 30.52% on meanings with three or more layers (a 29.62 percentage-point gap). Across all configurations evaluated on the frozen expanded key, cohort-wide mean recall shows a similar gradient: 55.45% (explicit), 34.57% (double), and 27.68% (triple or deeper) across the original 26 configurations; 52.17%, 26.82%, and 30.35% across the nine fresh five-run configurations; and 25.65%, 10.84%, and 12.67% across the ten three-run configurations (chiefly smaller, open-weight, and earlier generations). Averaged over all 45 Domain 1 configurations (205 runs), mean weighted recall falls from 48.17% on explicit items to 27.75% on double-layer items and 24.88% on triple-layer or deeper items. Because layers also differ in topic frequency and credit opportunities, the drop remains descriptive.

**Fresh models on the frozen key.** Evaluating 19 additional configurations against the frozen Domain 1 key expanded the leaderboard to 45 configurations across 11 providers without altering any first-release scores. Among the nine fresh five-run models, Google’s Gemini 4 Carbon (`65.42 ± 1.40`) set the overall high mark, followed by GPT-6.1 Sol (`61.99 ± 1.61`), GPT-6 Astra (`61.71 ± 3.23`), Gemini 4 Argon (`60.63 ± 1.86`), and GPT-5.6 Sol (`57.59 ± 3.88`), while the open-weight `gpt-oss-120b` averaged `23.99 ± 2.40` (`74.47%` missed weight, `12.13` invented claims per run). Across all 45 Domain 1 configurations, inter-judge Spearman rank correlation ranged from 0.9842 to 0.9939 (mean absolute difference 1.73 to 3.43 points, compared with 0.9795 to 0.9877 and 2.11 to 4.28 points on the original 26).

**Sensitivity to reasoning effort.** Figure 1 includes every model evaluated across all four effort tiers in the first release. Raising requested effort from low to the highest tier increased mean score by 12.99 points for Gemini 4 Neon (46.70 to 59.69) and 9.02 for Claude Opus 5.5 (40.89 to 49.91), while GPT-6.2 Astra rose 3.43 points (53.58 to 57.01) and Claude Fable 5.2 held flat at both endpoints (57.40, peaking at 58.80 on high). On the expanded leaderboard, three other families evaluated only at high and extra-high settings (Grok 4.7, Kimi K3.1 Pro, and DeepSeek V4 Pro) showed slightly lower means at extra-high (-0.44 to -2.39 points), confirming that higher requested effort helps some architectures substantially and saturates or over-thinks on others.

<figure><img src="/culture/paper/effort.png" alt="Four model series from low to highest effort. Gemini rises from 46.70 to 59.69, Opus from 40.89 to 49.91, Astra from 53.58 to 57.01, and Fable begins and ends at 57.40." /><figcaption><strong>Figure 1.</strong> Mean response score by requested reasoning effort. Whiskers show one within-configuration standard deviation, computed with divisor <i>n</i>. They describe observed variation on the fixed evaluation material. Each panel uses the same score axis.</figcaption></figure>

**Missed versus invented errors in practice.** Separating omissions from fabrications resolves near-ties across real Domain 1 configurations whose composite scores sit within roughly two points of each other:

| Configuration | Score (*S*) | Missed weight | Invented / run | Precision (*P*) |
| :--- | :---: | :---: | :---: | :---: |
| GPT-6.2 Sol [high] | 52.32 | 47.68% | 0.00 | 1.0000 |
| Nemotron 3 Ultra [high] | 53.43 | 44.64% | 13.22 | 0.8615 |
| GPT-6.2 Sol [xhigh] | 54.91 | 45.08% | 0.07 | 0.9992 |
| Claude Opus 5 [high] | 54.35 | 45.17% | 2.87 | 0.9649 |
| GPT-6 Luna [high] | 13.16 | 86.82% | 0.11 | 0.9980 |
| Inkling 2 Mini [medium] | 13.82 | 85.58% | 4.44 | 0.8280 |

GPT-6.2 Sol at high effort and Nemotron 3 Ultra sit 1.11 composite points apart (52.32 vs. 53.43), yet GPT-6.2 Sol records zero invented claims per run while Nemotron averages 13.22. At a much lower tier, GPT-6 Luna (13.16, 0.11 invented) and Inkling 2 Mini (13.82, 4.44 invented) differ by 0.66 score points while differing forty-fold in fabrication rate. Downstream users with low tolerance for spurious explanations require both numbers.

## 4. Cross-domain generalization

To test whether rankings hold beyond Domain 1, we evaluated subsets of models (`n = 3` trials per configuration) on pre-frozen base keys in Domain 2 (23 configurations, 69 runs, 25 items, weight 40) and Domain 3 (22 configurations, 66 runs, 108 items, weight 174). A fourth prepared domain (26 configurations, 66 collected responses) currently has zero judge evaluations and is left out of scoring.

| Domain | Configs | Runs | Mean *S* | Mean missed | Mean invented | Judge Spearman rho | Top configuration (*S*) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Domain 1 (frozen expanded) | 45 | 205 | 44.00 | 55.75% | 1.71 | 0.9842 to 0.9939 | Gemini 4 Carbon [high] (65.42) |
| Domain 2 (frozen base) | 23 | 69 | 57.94 | 41.79% | 0.30 | 0.9389 to 0.9772 | Gemini 4 Neon [high] (74.20) |
| Domain 3 (frozen base) | 22 | 66 | 69.50 | 30.37% | 0.72 | 0.9896 to 0.9944 | Claude Fable 5.2 [high] (90.74) |

Across shared configurations, ranking transfers strongly between Domain 1 and Domain 3 (Spearman rho = 0.9653, n = 22), where the top models match closely and only minor shifts occur within the top six. By contrast, Domain 2 produces substantially weaker rank agreement with both Domain 1 (rho = 0.6533, n = 23) and Domain 3 (rho = 0.6894, n = 22). Relative to its position among the 23 shared configurations in Domain 1, GPT-6.2 Astra [xhigh] drops 13 places on Domain 2 (5th to 18th; score 57.01 to 52.92), whereas Claude Sonnet 5.5 [high] climbs seven places (14th to 7th; 47.05 to 67.25) and Gemini 4 Neon [high] reaches first place (74.20). Base-key item difficulty also varies with domain composition: on Domain 2, recall across explicit, double, and triple-plus strata was 52.11%, 60.74%, and 61.11% (only two triple-layer items), while on Domain 3 it was 62.00%, 73.45%, and 56.82%. Single-domain benchmarks therefore risk mistaking specialization in one interpretive register for general cultural competence.

## 5. Matched cueing experiment

Why do models miss culturally situated meanings on full passages? A failure to explain an allusion can reflect absent factual knowledge, failure to notice that stored knowledge applies to the wording, or an inability to justify how the wording triggers the meaning. Prior studies of model judges also note response-style effects [4]. To separate retrieval activation from downstream explanation and over-interpretation, we constructed 20 matched item triplets sampled across Domains 1 (12 items), 2 (4 items), and 3 (4 items). Each item appeared in three conditions across a three-batch Latin square in three independent closed-book trials per model across five model families (`900` total responses, `2,700` blind judge verdicts from `mythos`, `astra`, and `neon` families): unaided passage, passage paired with a short neutral background fact, and a literal control sentence matched for surface structure or topic (10 bare literal controls, 10 controls paired with an irrelevant plausible background fact).

| Model family | Unaided recall | Cued recall | Cueing gain | Control false alarm | Net discrimination |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Gemini 4 Neon (Google) | 80.83% ± 1.36 | 96.11% ± 0.79 | +15.28 pp | 0.00% | 96.11 pp |
| GPT-6.2 Astra (OpenAI) | 83.89% ± 1.57 | 95.83% ± 1.80 | +11.94 pp | 0.00% | 95.83 pp |
| Claude Opus 5.5 (Anthropic) | 69.72% ± 0.78 | 89.72% ± 3.75 | +20.00 pp | 0.00% | 89.72 pp |
| Nemotron 3 Ultra (NVIDIA) | 57.50% ± 1.18 | 84.44% ± 1.96 | +26.94 pp | 0.00% | 84.44 pp |
| Grok 4.7 (xAI) | 59.45% ± 3.93 | 78.61% ± 2.19 | +19.17 pp | 0.00% | 78.61 pp |
| Five-family mean | 70.28% | 88.94% | +18.67 pp | 0.00% | 88.94 pp |

Supplying a neutral background fact raised recall by +18.67 percentage points overall (from 70.28% unaided to 88.94% cued), with larger gains for lower-baseline models (+26.94 pp on Nemotron 3 Ultra, +20.00 pp on Claude Opus 5.5, +19.17 pp on Grok 4.7). Individual items with high-friction factual prerequisites jumped up to +72.22 percentage points when cued. Across all 300 literal control responses (150 bare and 150 paired with topically adjacent background facts), every model family achieved a 0.00% false-alarm rate, meaning models did not simply hallucinate allusions whenever background context was present. Yet cueing did not lift recall to 100%: averaged across families, 11.06% of cued items remained missed or only partially explained, and the two hardest cued items stayed at 53.33% and 51.11% recall even with the fact in context. Inter-judge agreement on the blind cueing verdicts remained high across all judge pairs (94.67% to 95.78% exact agreement; target Cohen’s kappa 0.8329 to 0.8622; control kappa 1.0000; model net-discrimination Spearman rho 0.9747 to 1.0000). These results point to two distinct bottlenecks in open-ended cultural reading: missing or unactivated factual retrieval accounts for most of the unaided gap, while connecting a known fact to multi-layer wording accounts for the residual gap under cueing.

## 6. Limits and future work

**Limits.** First, Domain 2 and Domain 3 are scored only against their pre-frozen base keys and await full candidate expansion; the fourth prepared domain remains ungraded. Second, judge panels in both full-passage and cueing evaluations are themselves language models drawn from three frontier families, so overlap between candidate and judge families cannot be ruled out where open-response phrasing biases arise [4]. Third, isolated passages strip out delivery, prosody, and broader cultural context that real readers rely on, and prior exposure of closed-weights models to underlying cultural material cannot be quantified without training data access.

**Future work.** The remaining validation step is independent human adjudication of disputed interpretations, alongside expanding and freezing keys across additional cultural traditions in future releases.

**Availability.** The [public results JSON](https://benchmark.aayush.art/culture/results.json) reports configuration-level scores, observed dispersion, missed rates, missed reference counts, invented claim counts, precision, and costs under `v2.0-frozen`. The interactive [leaderboard](https://benchmark.aayush.art/culture/) exposes sortable columns for every metric. Evaluation materials and raw responses remain private to prevent direct memorization in future training corpora.

## References

1. Yu Ying Chiu et al. (2025). [CulturalBench: A Robust, Diverse and Challenging Benchmark for Measuring LMs’ Cultural Knowledge Through Human-AI Red-Teaming](https://aclanthology.org/2025.acl-long.1247/). ACL.
2. Weiyan Shi et al. (2024). [CultureBank: An Online Community-Driven Knowledge Base Towards Culturally Aware Language Technologies](https://aclanthology.org/2024.findings-emnlp.288/). Findings of EMNLP.
3. Sewon Min et al. (2023). [FActScore: Fine-grained Atomic Evaluation of Factual Precision in Long Form Text Generation](https://aclanthology.org/2023.emnlp-main.741/). EMNLP.
4. Lianmin Zheng et al. (2023). [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685). NeurIPS Datasets and Benchmarks.
