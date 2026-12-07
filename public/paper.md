# Reading between the lines

*CultureBench and the measurement of cultural inference in language models*

Aayush Pokharel · December 2026 · Research report, v1.0

## Abstract

A reader can understand every word in a sentence and still miss what the speaker means. We study how often language models recover culturally situated meanings in a closed-book, open-response evaluation. Three model judges score anonymized answers, with a second review for defensible interpretations absent from the initial reference set. In the first release, spanning 26 configurations from seven providers in one domain, mean weighted recall fell from 60.14% on explicit meanings to 30.52% on meanings with three or more annotated layers. The author independently reviewed the results and confirmed the reported recall percentages. Increasing the requested reasoning effort improved some models substantially and produced little net change in others. A separate exploratory study of a recurrent model, Inkling-2-Mini, shows how the relative preference for two candidate answers can change across successive passes through the same weights. The behavioral and internal measurements address different questions. Together they suggest a testable distinction between having encountered a cultural association, detecting when it matters, and giving a warranted explanation.

## 1. What does a reader have to infer?

Consider a colleague who says “right on time” as a meeting ends. The literal meaning is easy to recover. To hear the rebuke, a listener needs to know who just arrived and what they missed. If the words also echo a familiar public remark, that history can change whom the rebuke implicates. Someone who recognizes the expression can still miss that change of stance. Conversely, a reader who notices a change of stance can invent a persuasive but unfounded account of its origin. A measure of interpretation needs to distinguish those two errors.

Cultural knowledge already has a substantial evaluation literature. Chiu et al. show how difficult it can be for a model to recognize several culturally acceptable answers to the same question [1]. CultureBank preserves differences among community accounts of the same practice [2]. These findings bear directly on the design of an answer key. Requiring one authorized reading can make a benchmark reward conformity precisely where the evidence permits disagreement.

CultureBench is an independently maintained evaluation of a narrower ability: whether a model, given language to interpret, volunteers a connection and supplies enough evidence for a reader to assess it. A list of possible answers would itself disclose which associations to consider. Open generation preserves that act of recognition. This matters in uses such as translation and explanation, where a reader often depends on the system to notice the very implication they cannot name. Transfer to either use remains an empirical question.

## 2. Study design and measurement

**Sampling.** A configuration pairs a model with a provider-defined reasoning-effort setting. Each of its *n* trials starts with the same input and a fresh conversation. Candidates have no search or retrieval tools. We summarize trials within configuration before comparing settings. Repetition measures variability in generation conditional on this material. It provides no additional independent sample of cultural settings.

**Judgment.** Three judges from different model families receive anonymized responses and an initial set of reference interpretations. Each judge assigns full, half, or zero credit to each reference. A second review considers candidate observations outside the initial set. Two endorsements admit a new observation to the shared reference set used for the depth analysis. For the published overall score, each judge uses its own accepted additions and weights. This distinction matters whenever the judges disagree about a plausible reading.

**Score.** Let *R* be the percentage of available reference weight recovered according to one judge. Let *V* count full matches, half-credit matches at half weight, and accepted additions. Let *H* count errors flagged by the judge, including candidate additions it classified as false. Define *P = V / (V + H)*, with *P = 1* when both counts are zero. Each judge assigns

<p class="equation" aria-label="S equals R times the sum of 0.75 and 0.25 times P"><i>S</i> = <i>R</i> (0.75 + 0.25<i>P</i>) <span>(1)</span></p>

The response score is the arithmetic mean across judges. The coefficient makes an explicit value judgment: a response with little coverage cannot score highly through caution alone, while unsupported claims can reduce earned credit by up to one quarter. The precision term covers adjudicated claims. FActScore motivates checking factual claims individually [3]. An interpretive connection additionally requires evidence that the fact is relevant to this use of the language.

## 3. What the responses recover

**Human review.** After model scoring, Aayush Pokharel independently reviewed the evaluation results and confirmed the weighted recall percentages reported below.

**Depth of interpretation.** For each model family we selected its highest-scoring eligible setting. Settings with at least half their responses truncated were ineligible for this analysis. Within each depth group, we computed weight-adjusted credit, averaged across trials, and then gave each of the eight eligible families equal weight. Recall was 60.14% for explicit meanings, 39.28% for two-layer meanings and 30.52% for meanings with three or more layers. The 29.62 percentage-point gap is descriptive. The groups also differ in content, frequency and the number of ways an answer can earn credit. The comparison cannot isolate depth as the cause of the gap.

**Sensitivity to reasoning effort.** Figure 1 includes every model evaluated at all four settings. Increasing effort from low to the highest setting raised the mean by 12.99 points for Gemini 4 Neon and 9.02 for Claude Opus 5.5. Claude Fable 5.2 had the same rounded mean at both endpoints, 57.40, and its highest mean at the intervening high setting, 58.80. Provider settings have ordinal meaning within each model. The study lacks a common unit of inference compute across providers.

<figure><img src="/paper/effort.png" alt="Four model series from low to highest effort. Gemini rises from 46.70 to 59.69, Opus from 40.89 to 49.91, Astra from 53.58 to 57.01, and Fable begins and ends at 57.40." /><figcaption><strong>Figure 1.</strong> Mean response score by requested reasoning effort. Whiskers show one within-configuration standard deviation, computed with divisor <i>n</i>. They describe observed variation on the fixed evaluation material. Each panel uses the same score axis.</figcaption></figure>

**Consistency of grading.** Pairwise Spearman correlations between judges ranged from 0.9795 to 0.9877 across the 26 configuration means. Over the same comparisons, the mean absolute difference in scores ranged from 2.11 to 4.28 points. Judges can order systems similarly while assigning materially different scores. Rank agreement on averages leaves open whether a particular reading is correct, especially where candidate and judge families overlap. Prior studies of model judges document preferences related to style and verbosity [4].

## 4. An exploratory view inside a recurrent model

Behavioral scores leave open when an association becomes available during computation. To examine that question directly, we used a separate set of 48 short probes with a local Inkling-2-Mini checkpoint. Its recurrent core executes three times with shared weights. Each probe pairs a target answer with a distractor. At the final prompt position we apply the model’s output normalization and vocabulary projection to the intermediate residual state, then subtract the distractor’s first-token logit from the target’s. A positive margin favors the target in this pairwise comparison. The same two tokens are compared at every stage of a given probe.

<figure><img src="/paper/probes.png" alt="Mean projected target-minus-distractor logit margin at three passes. For unsupported premises it changes from −3.60 to −2.40 to +3.15. On implicit meanings it rises from +1.24 to +1.54 to +6.59." /><figcaption><strong>Figure 2.</strong> Readout at the end of each recurrent pass, averaged within each of four sets of 12 probes. Zero denotes equal logits for the two alternatives. The model continues through additional layers after the third pass.</figcaption></figure>

The most informative reversal occurred on probes whose premise lacked support. The mean projected margin favored the distractor after the first two passes and favored the target after the third. At the actual output, the target outranked the distractor on eight of twelve such probes. On implicit-meaning probes it did so on all twelve. A group mean can cross zero even when individual probes follow different paths. These comparisons also leave the probability assigned to every other vocabulary token unconstrained.

A direct vocabulary readout is sensitive to how intermediate representations align with the output embedding. Belrose et al. document this problem and develop a trained lens to address it [5]. Our readout uses the original output projection throughout. It identifies a point at which to intervene in a future experiment. To attribute the change to a particular computation would require perturbing that computation and measuring the effect on the output, as in circuit-tracing work [6]. No observation inside this checkpoint identifies the mechanism behind another model’s score in Figure 1.

## 5. Interpretation and limits

The practical distinction is between omission and invention. A system that consistently misses indirect meanings may give a reader a dependable but incomplete account. A system that offers unsupported connections introduces a different editorial burden: the reader must check the explanation before repeating it. Those two systems can have the same composite score. For a downstream use, the relative cost of these errors should determine how one reads Equation 1.

The release covers a single private domain. Its depth labels reflect choices made by the evaluators, and the respondents helped expand the reference set against which their answers were assessed. That design recovers legitimate omissions from the initial key, but can favor interpretations proposed by the participating systems. A stronger test would freeze the expanded set before evaluating a fresh cohort, and ask additional human readers to adjudicate individual disagreements while blinded to model identities. A matched cueing experiment, in which a model first interprets unaided and later receives the relevant background fact, could help distinguish failure to retrieve the fact from failure to use it.

**Availability.** The [versioned public results](https://github.com/Aayush9029/benchmark.aayush.art/blob/d898b6c/public/results.json) contain configuration-level scores, observed dispersion and costs. The [leaderboard](https://benchmark.aayush.art/) provides the full comparison. Evaluation materials and individual answers are withheld to reduce direct exposure of future candidates to the test. Prior exposure of a model to the underlying cultural material remains possible, and independent item-level replication requires access to the private collection.

## References

1. Yu Ying Chiu et al. (2025). [CulturalBench: A Robust, Diverse and Challenging Benchmark for Measuring LMs’ Cultural Knowledge Through Human-AI Red-Teaming](https://aclanthology.org/2025.acl-long.1247/). ACL.
2. Weiyan Shi et al. (2024). [CultureBank: An Online Community-Driven Knowledge Base Towards Culturally Aware Language Technologies](https://aclanthology.org/2024.findings-emnlp.288/). Findings of EMNLP.
3. Sewon Min et al. (2023). [FActScore: Fine-grained Atomic Evaluation of Factual Precision in Long Form Text Generation](https://aclanthology.org/2023.emnlp-main.741/). EMNLP.
4. Lianmin Zheng et al. (2023). [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685). NeurIPS Datasets and Benchmarks.
5. Nora Belrose et al. (2023). [Eliciting Latent Predictions from Transformers with the Tuned Lens](https://arxiv.org/abs/2303.08112). arXiv:2303.08112.
6. Emmanuel Ameisen et al. (2025). [Circuit Tracing: Revealing Computational Graphs in Language Models](https://transformer-circuits.pub/2025/attribution-graphs/methods.html). Transformer Circuits Thread.
