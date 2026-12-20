# Prompting small, locally run LLMs (about 1B to 30B) for classification-style judgement with structured output: evidence as of December 2026

Design being judged (for the report writer): one multiple-choice question per call; 25 to 75 named options plus "None"; answer constrained by grammar / JSON schema to an enum (`{"answer": "..."}`); no reasoning text and thinking switched off; temperature 0; zero-shot; optional short preamble of definitions or rules.

How to read these notes: "small open" means results measured on open-weight models of roughly 1B to 30B; "frontier" means hosted models such as GPT-4o or Claude. Where I only saw an abstract or a search snippet, the bullet says so. Several 2026 items are preprints or workshop papers and are marked.

## 1. Reasoning before the answer: does a rationale (or a "reason" field before "answer") help, and does constrained decoding hurt?

### Takeaway
Constraining the output to a schema does not itself hurt classification and often helps; what hurts is making the model commit to the answer before any reasoning. For small open models, a short reasoning step placed before the answer gave roughly +1 to +7 points on knowledge multiple-choice in two 2026 studies, with larger gains when the label space is large or the judgement is subtle, but the effect is model-specific and sometimes negative on easy, few-class tasks, so an answer-only enum with thinking off is a defensible speed-first choice that leaves measurable accuracy on the table for some models.

### Cited Findings

**"Let Me Speak Freely?" (Tam et al., EMNLP 2024 Industry Track)**
- Models: gpt-3.5-turbo, claude-3-haiku, gemini-1.5-flash, plus small open LLaMA-3-8B-Instruct and Gemma-2-9B-Instruct (Mistral-7B and GPT-4o-mini in an appendix). Compared JSON-mode, format-restricting instructions and a two-step "answer in natural language, then convert" approach — [Tam et al. 2024, arXiv v3](https://arxiv.org/html/2408.02442v3)
- Reasoning tasks got worse under JSON: LLaMA-3-8B on GSM8K 74.7 (text) to 48.9 (JSON); Last Letter 70.1 to 28.0. GPT-3.5 GSM8K 76.6 to 49.3. The paper concludes "stricter format constraints generally lead to greater performance degradation in reasoning tasks" — [Tam et al. 2024](https://arxiv.org/html/2408.02442v3)
- Classification tasks went the other way: JSON-mode "performs competitively, and in some cases, surpasses the other three methodologies"; the authors' hypothesis is that constraining possible answers reduces answer-selection errors. Zero-shot text to JSON figures as extracted from the paper's tables (extracted by a summarising tool; verify against the paper before quoting): DDXPlus LLaMA-3-8B 12.0 to 23.4, Gemma-2-9B 22.9 to 53.0; MultiFin Gemma-2-9B 70.0 to 70.2, LLaMA-3-8B 60.3 to 57.7; but Task280 LLaMA-3-8B 65.3 to 39.5 (a large drop) — [Tam et al. 2024](https://arxiv.org/html/2408.02442v3); [ACL Anthology record](https://aclanthology.org/2024.emnlp-industry.91)
- Field order was the mechanism behind the worst drop: "100% of GPT 3.5 Turbo JSON-mode responses placed the 'answer' key before the 'reason' key", turning chain-of-thought into direct answering. The paper's recommendations include putting the reasoning field before the answer field and using JSON-mode for classification — [Tam et al. 2024](https://arxiv.org/html/2408.02442v3)
- Adding a schema raised prompt sensitivity: LLaMA-3-8B GSM8K in JSON 64.67 without a schema constraint vs 48.90 with one; Claude 3 Haiku 86.99 (±0.2) vs 23.44 (±22.9) — [Tam et al. 2024](https://arxiv.org/html/2408.02442v3)

**dottxt / Outlines rebuttal, "Say What You Mean" (Will Kurt, 2024)**
- Re-ran the three reasoning tasks on Llama-3-8B-Instruct with true constrained generation and the same prompt for both arms: GSM8K 0.77 unstructured vs 0.78 structured; Last Letter 0.73 vs 0.77; Shuffled Objects 0.41 vs 0.44, i.e. no loss and a small gain — [dottxt blog](https://blog.dottxt.ai/say-what-you-mean.html)
- Criticisms of Tam et al.: different prompts for the structured and unstructured arms; an under-specified JSON prompt; an LLM "perfect parser" that a hand-written regex beat (0.57 vs 0.61 on Last Letter); and conflating JSON-mode with true constrained decoding. Their own structured schema puts `"reasoning"` before `"answer"` — [dottxt blog](https://blog.dottxt.ai/say-what-you-mean.html)
- Their prompting advice: use the model's chat template, include an example that matches both task and target structure, make sure the schema is actually in the prompt. Caveat: dottxt sells structured generation, and this is their own re-implementation on one model — [dottxt blog](https://blog.dottxt.ai/say-what-you-mean.html)

**"Structure Tax" (Kumar, Kanishka, Mandora; AACL 2026)**
- Five models including small open Llama-3.1-8B and Gemma3-4B; compares free-form, answer-first (A,R) and reasoning-first (R,A) in JSON and XML. Abstract: "reasoning-first field ordering matches or exceeds free-form accuracy, while answer-first ordering causes steep drops, particularly in smaller models" — [Structure Tax, AACL 2026](https://aclanthology.org/2026.aacl-long.209.pdf)
- MMLU (multiple choice, the closest task to classification), JSON answer-first vs JSON reasoning-first: Llama-3.1-8B 64.14 vs 71.26 (+7.1); Gemma3-4B 60.29 vs 63.10 (+2.8); GPT-4o 82.50 vs 87.46. Free-form: 62.83, 59.76, 79.95 — [Structure Tax, Table 1](https://aclanthology.org/2026.aacl-long.209.pdf)
- GSM8K (multi-step arithmetic): answer-first XML collapses to 10.98% for both small models vs 83.5 to 87.1% reasoning-first — [Structure Tax, Table 1](https://aclanthology.org/2026.aacl-long.209.pdf)
- Counter-example in the same table: on LogicBench, answer-first JSON was as good or better than reasoning-first for the small models (Llama-3.1-8B 76.00 vs 74.60; Gemma3-4B 69.40 vs 66.00), so the reasoning-first gain is not universal — [Structure Tax, Table 1](https://aclanthology.org/2026.aacl-long.209.pdf)
- "Smaller models are more fragile: Llama-3.1-8B and Gemma3-4B show the largest collapses under A,R and higher run-to-run variance"; reasoning-first also reduced calibration error — [Structure Tax](https://aclanthology.org/2026.aacl-long.209.pdf)

**"A, B, C, or Stable?" (Hanna and Feng, arXiv Oct 2026, preprint)**
- MMLU, direct answer vs "reason then answer", one call each: Llama-3.1-8B 59.12 to 65.61 (+6.5); Qwen2.5-7B 74.30 to 75.26 (+1.0); GPT-4.1 mini 81.84 to 89.12 (+7.3); Claude Haiku 4.5 84.47 to 86.75 (+2.3). The paper notes adding reasoning "does not consistently improve every strategy" — [Hanna & Feng 2026](https://arxiv.org/pdf/2608.11947)

**Other 2025 to 2026 evidence on constrained decoding and small models**
- "The Constraint Tax" (Ray, arXiv May 2026, single-author preprint, abstract only read): on sub-3B models (Qwen2.5-0.5B, Qwen2.5-1.5B, SmolLM2-1.7B; 15,000 generations) hard answer-only schema decoding raised schema validity 61.5% to 100% but cut answer accuracy 19.7% to 11.0%, and wrong-but-valid outputs rose 49.5% to 88.9%. Conclusion: "reason free, constrain late"; "The error is semantic, not structural." The task mix is not stated in the abstract — [Ray 2026](https://arxiv.org/abs/2605.26128)
- "Thinking Before Constraining" (arXiv Jan 2026): lets the model reason freely until a trigger token, then switches to constrained generation, costing "10–20 extra tokens". Against a two-step natural-language-then-parse baseline: Gemma2-9B on DDXPlus 22.9 to 50.1; LLaMA3-8B GSM8K 74.7 to 77.9. But Qwen3-1.7B dropped on GSM8K 73.8 to 59.0 because it fired the trigger early, so very small models can mishandle hybrid schemes — [Thinking Before Constraining](https://arxiv.org/html/2601.07525v1)

**Does chain-of-thought help classification specifically?**
- "To CoT or not to CoT?" (Sprague et al., ICLR 2025): CoT "gives strong performance benefits primarily on tasks involving math or logic, with much smaller gains on other types of tasks" (search-result summary of the paper) — [Sprague et al.](https://arxiv.org/pdf/2409.12183v2)
- TextReasoningBench (Guo et al., arXiv Mar 2026): text classification with 2 to 6 classes; small models = GPT-4o-mini, Qwen3-8B, Llama-3.1-8B, Gemma-3-4B. Mixed: Qwen3-8B irony F1 44.02 (direct) to 66.07 (CoT); Gemma-3-4B sarcasm 28.55 to 47.30; but Llama-3.1-8B irony 70.19 to 61.97 (CoT worse). Direct answering had the best accuracy-per-token in 18 of 20 small-model configurations; "for small models, reasoning is not a generally cost-effective strategy". Tree- and graph-of-thought often hurt — [TextReasoningBench](https://arxiv.org/html/2603.19558v1)
- "Task Complexity Matters" (Huang and Wang, arXiv Feb 2026, abstract only): across 504 configurations and seven model families, reasoning degraded binary sentiment by up to 19.9 F1 points but improved 27-class emotion recognition by up to 16.0 points; overhead 2.1x to 54x; the harm on simple tasks is attributed to "systematic over-deliberation" — [Huang & Wang 2026](https://arxiv.org/abs/2602.24060)

**Built-in thinking modes on small models**
- "Explicit Reasoning Makes Better Judges" (Jayarao et al., arXiv 2025/2026): Qwen3 0.6B, 1.7B and 4B as judges on RewardBench; thinking mode gave "approximately 10% points higher accuracy with little overhead (under 2x)", while few-shot gave "modest gains at a higher cost (>8x)"; thinking was also more consistent under position and other bias probes (about 91% consistency vs about 6 points lower without) — [Jayarao et al.](https://arxiv.org/pdf/2509.13332)
- NVIDIA's Nemotron 3 Nano 30B-A3B card: reasoning is on by default (`enable_thinking`); turning it off brings "a slight decrease in accuracy for harder prompts that require reasoning" — [NVIDIA Nemotron 3 Nano docs](https://docs.api.nvidia.com/nim/reference/nvidia-nemotron-3-nano-30b-a3b)
- A contract-clause benchmark reported thinking lowered correctness for Qwen3 4B and 8B on span identification (search snippet only; not opened) — [ContractEval](https://arxiv.org/pdf/2508.03080)

### Inferences
- The Tam vs dottxt dispute is mostly about reasoning tasks and about JSON-mode vs true grammar-constrained decoding. Both sides agree on the two points that matter here: constraining a classification answer to the allowed labels is safe or helpful, and if any reasoning is wanted it must be generated before the answer.
- An answer-only enum is functionally the "answer-first" condition: the answer tokens are produced with no preceding reasoning. On knowledge-style multiple choice this cost small models about 1 to 7 points in the two studies that measured it (Structure Tax; Hanna and Feng), but it was neutral or better on some tasks (LogicBench; easy few-class sentiment).
- The one study that varied the number of classes found reasoning hurts at 2 classes and helps at 27, which suggests a 25-to-75-option question is on the side where a short rationale is more likely to help than hurt. This is a single abstract-level result and should be treated as a hypothesis to test, not a rule.
- The cheapest way to test it within a constrained-decoding setup is a schema with a short, length-capped `"reason"` string before the `"answer"` enum (or thinking on with a small budget), compared against answer-only on a labelled sample. Expect about 10 to 100 extra output tokens per call.

### Gaps
- No study found that tests reasoning-first vs answer-only specifically with a long enum (25 to 75 labels) under grammar-constrained decoding on small local models.
- No independent replication of the dottxt numbers was found.
- Whether a native thinking mode or an in-schema `reason` field is better for small models was not directly compared in anything I read.
- How Ollama handles `think` together with `format` (whether thinking text is produced before the constrained answer, and whether it is itself constrained) is not documented on the pages read; see section 8.

## 2. Long option lists: accuracy vs number of options, position and label bias, and mitigations

### Takeaway
Accuracy falls steadily as the candidate list grows, small models fall much faster than large ones, and the failure shows up as a strong preference for early-listed candidates; at 25 to 75 options a small model is in the range where this matters. Measured mitigations are shuffling the list and voting across several orders, narrowing hierarchically, or shortlisting candidates first; each costs extra calls.

### Cited Findings

**Accuracy vs number of options**
- "Overwhelmed by Choice" (Lin et al., NeurIPS 2026 Trust-AI-Eval workshop; arXiv Sep 2026): candidate counts N in {5, 10, 20, 40, 80, 160}; "accuracy consistently decreases as the number of options grows across tasks and model families." HotpotQA candidate selection, N=5 to N=160: Phi-4-mini 88.0% to 28.7%; Llama-3.1-8B 95.3% to 62.2%; Qwen3-30B 99.3% to 91.2%. MIMIC diagnosis selection with Phi-4-mini: 85.0% to 9.0%. Per-N values between 5 and 160 are only in figures — [Lin et al. 2026](https://arxiv.org/html/2609.32809)
- The drop is not explained by prompt length alone: padding with irrelevant tokens did not reproduce it (changes of about -6.5 to +6.4 points). The model's probability on the correct answer collapses: Llama-3.1-8B P(gold) 0.88 to 0.44 and Phi-4-mini 0.92 to 0.16 from N=5 to N=160; Qwen3-30B 0.97 to 0.89 — [Lin et al. 2026](https://arxiv.org/html/2609.32809)
- Chain-of-thought, self-critique, few-shot and pairwise prompting raise accuracy at small N but "All reasoning strategies degrade substantially as the number of options increases" — [Lin et al. 2026](https://arxiv.org/html/2609.32809)
- "From Haystack to Needle" (Vandemoortele et al., 2025): zero-shot prompts list classes flat and "This becomes increasingly problematic as the number of potential classes expands." Datasets with 11 to 102 classes (e.g. Banking77, 77 classes; Amazon Massive Intent, 59). Smallest model tested was Gemma-2-27B — [Vandemoortele et al. 2025](https://arxiv.org/html/2502.08436v2)
- Smaller option-count studies are mixed: an audio benchmark saw one model fall 51.4% (3 options) to 37.8% (10 options); an older ChatGPT study saw only about a 2% drop from adding a fifth option (search snippets only) — [MMAU-Pro](https://arxiv.org/pdf/2508.13992); [ChatGPT test-question study](https://arxiv.org/pdf/2402.14881)

**Position and label bias**
- With long lists the bias is toward the front. Share of predictions falling in five equal position bins (front to back) at N=160 on HotpotQA: Phi-4-mini 0.81/0.10/0.02/0.01/0.01; Llama-3.1-8B 0.48/0.14/0.10/0.13/0.13; Qwen3-30B 0.26/0.15/0.21/0.20/0.20. On MIMIC, Llama-3.1-8B put 0.81 in the first bin. The bias persisted when index labels were reversed, so it follows position, not the label token — [Lin et al. 2026](https://arxiv.org/html/2609.32809)
- With 4 lettered options the dominant bias is toward particular letters. Zheng et al. (ICLR 2024, 20 models incl. llama-2 and vicuna 7B/13B): moving the correct answer to position A raised llama-30B MMLU accuracy 53.1 to 68.2; small models showed the largest imbalance (recall std: llama-2-7B 23.0, llama-7B 18.5); "token bias is a more salient intrinsic cause" than position; chain-of-thought barely reduced it on gpt-3.5 (5.5 to 4.5) and an explicit "don't be biased" instruction did not help — [Zheng et al. 2024](https://arxiv.org/html/2309.03882v4)
- Removing option letters reduced imbalance (average -6.4) but cost accuracy (average -2.1) and is "not a practical method" per the authors — [Zheng et al. 2024](https://arxiv.org/html/2309.03882v4)
- Per-question instability on small models is large even with 4 options: share of MMLU questions whose answer changes across the four cyclic rotations of the options: Llama-3.1-8B 54.74%; Qwen2.5-7B 31.23%; GPT-4.1 mini 20.26%; Claude Haiku 4.5 22.54% — [Hanna & Feng 2026](https://arxiv.org/pdf/2608.11947)
- Llama2-13B lost 33.89% MMLU accuracy after random permutation of option positions in another study (search snippet only) — [Fool Your (Vision and) Language Model](https://arxiv.org/html/2310.01651v3)

**Mitigations with numbers**
- Shuffle-and-vote: cyclic permutation (4 calls) on MMLU gave Llama-3.1-8B 59.12 to 61.93 and Qwen2.5-7B 74.30 to 75.18; combined with reasoning, 70.70 and 78.42 — [Hanna & Feng 2026](https://arxiv.org/pdf/2608.11947). Zheng et al. report cyclic permutation at 4x cost gives on average +4.9 accuracy; their cheaper prior-estimation method PriDe gives +1.2 at 1.15x cost (needs token probabilities) — [Zheng et al. 2024](https://arxiv.org/html/2309.03882v4)
- At N=160 with Llama-3.1-8B on HotpotQA: single pass 57.5%; hierarchical partitioning 71.0% (42 calls per item); permutation-based inference 76.5% (5.76 calls per item). Note an internal inconsistency: the paper's appendix reports permutation at 54.38 ± 1.00% over five seeds, and the abstract's "roughly 20 percentage points" does not match the 13.5-point hierarchy gain — [Lin et al. 2026](https://arxiv.org/html/2609.32809)
- Label-space reduction (rank and prune candidate classes iteratively, then vote): macro-F1 gains averaged +7.0% for Llama-3.1-70B, +5.1% for Gemma-2-27B, +3.3% for Claude 3.5 Sonnet; gains are "inversely related to the baseline performance"; the method is computationally heavy — [Vandemoortele et al. 2025](https://arxiv.org/html/2502.08436v2)
- Retrieve-then-classify: show the model only the labels most similar to the input (dense retriever), demonstrated on intent classification with more than 50 classes — [Milios et al. 2023](https://arxiv.org/abs/2309.10954). Related retrieve-and-rerank pipelines: Infer-Retrieve-Rank and ICXML for extreme multi-label classification; a financial tagging system retrieves the top 10 tags by embedding similarity then reranks with an LLM and majority voting (search summaries only) — [In-Context Learning for Extreme Multi-Label Classification](https://www.arxiv.org/pdf/2401.12178); [ICXML](https://arxiv.org/html/2311.09649v2); [XBRL tagging](https://arxiv.org/html/2603.25263v1)
- Hiding the options and matching a free-text answer afterwards by embedding similarity removes order effects by construction but "loses significantly in accuracy" (Qwen2.5-7B -15.09 points with visible options and semantic matching) — [Hanna & Feng 2026](https://arxiv.org/pdf/2608.11947)

### Inferences
- 25 to 75 options sits between the N=20 and N=80 points of the one study that swept option count on small models; exact losses at those points were not available in text, but end points suggest a 4B-class model loses most of its accuracy by N=160 and an 8B-class model about a third, while a 30B-class model loses under 10 points. The local model's size therefore matters more here than any prompt wording.
- Because the bias with long lists is toward early positions, a fixed alphabetical or fixed-order list will systematically favour whatever is listed first. Shuffling the option order per call (and voting over 3 to 5 orders when the stakes justify it) is the mitigation with the most direct evidence. With temperature 0, reordering options is also the only source of diversity for voting.
- Using full option names as enum values (not letters or numbers) avoids the letter-token bias documented by Zheng et al., but does not remove position bias.
- A cheap pre-filter (embedding similarity to cut 75 options to about 10 to 20, always keeping "None") is supported in principle by the retrieval and label-space-reduction papers, but those were measured on larger models or with few-shot demonstrations; the risk is the correct option being filtered out.

### Gaps
- No per-N accuracy table for N=20, 40, 80 on small models (figures only in Lin et al.).
- No study found of position bias when the answer is constrained to an enum of option names (rather than letters or indices) on small models.
- Embedding shortlisting followed by a small local LLM (under 30B) was not found measured head-to-head against a flat list.
- Lin et al. is a workshop paper with at least one internal numeric inconsistency; treat its mitigation numbers as indicative.

## 3. "None of the above" and abstention

### Takeaway
Models of every size are biased toward picking some listed option: when "None of the above" is the correct answer, accuracy falls by roughly 30 to 50 percent, and small models are not spared. No prompt-only fix with measured success was found; the supported workarounds are structural (a separate yes/no check, confidence thresholding, or fine-tuning).

### Cited Findings
- "None of the Above, Less of the Right" (Tam et al., Findings of ACL 2025): 28 LLMs from 1.5B to 671B on MMLU; "consistent 30–50% drop in performance when NA is the correct answer"; the drop "occurs regardless of model scale or baseline performance". Table average 0.738 baseline to 0.350 with NA as the answer; e.g. Llama-3.1-70B 0.884 to 0.461; Qwen2.5-72B 0.931 to 0.531. Small open models tested include Llama-3.2-1B/3B, Qwen2.5-1.5B/3B, gemma-2-2b, Mistral-7B — [Tam et al. 2025](https://arxiv.org/html/2503.01550v1); [ACL Anthology](https://aclanthology.org/2025.findings-acl.1031)
- Strongly domain-dependent: about 14.6 to 18% drop for college mathematics vs 48 to 66% for business ethics (abstract and body give slightly different figures). The authors' explanation: where an answer can be computed first, the model can notice that nothing matches; for judgement-style questions it cannot — [Tam et al. 2025](https://arxiv.org/html/2503.01550v1)
- When NA is present only as a distractor, the "Baseline avoids choosing 'None of the above' options", i.e. models under-select it rather than over-select it — [Tam et al. 2025](https://arxiv.org/html/2503.01550v1)
- All experiments already used zero-shot chain-of-thought, so reasoning alone does not remove the bias; rewording the NA option (e.g. "Answer not found") left the model ranking "nearly unchanged" — [Tam et al. 2025](https://arxiv.org/html/2503.01550v1)
- Fine-tuning LLaMA-3-8B on NA questions raised NA-as-answer accuracy 0.285 to 0.495 (SFT) and 0.577 (DPO) but lowered accuracy when NA was only a distractor (0.641 to about 0.55) — [Tam et al. 2025](https://arxiv.org/html/2503.01550v1)
- Humans show the same pattern more mildly: average scores 0.614 to 0.418 when NA is correct (DiBattista et al., as cited) — [Tam et al. 2025](https://arxiv.org/html/2503.01550v1)
- "None of the Others" (2025): replacing the correct option with "None of the other answers" cut accuracy by 10% to 92.5% depending on the model (search summary only) — [None of the Others](https://arxiv.org/pdf/2502.12896)
- Related: scoring each option in isolation performs badly on relational options such as "all of the above" — [Hanna & Feng 2026](https://arxiv.org/pdf/2608.11947)

### Inferences
- In a design where "None" is one enum value among 25 to 75 named options, a small model should be expected to under-use "None": it will often return the nearest-looking named option when the true answer is that none fits. This is exactly the judgement-style (non-computable) setting where the drop was largest.
- Splitting the decision is the logical workaround the evidence points to: first ask a focused yes/no ("does any listed option fit?") or ask per-candidate fit, then choose among candidates; or pick the best option and separately verify it ("does X fit? yes/no"). This converts abstention from "choose the NA item" into a binary judgement. I found no paper measuring this two-step design against a single-step NA option on small models, so it remains an inference.
- A second route is to abstain by confidence: treat the answer as "None" when the top option's probability or its agreement across shuffled orders is low (see section 5).

### Gaps
- No measured prompt-level mitigation (wording, placement of the None option first vs last, definitions of when to answer None) was found.
- No data on how the NA bias changes with the number of options (all studies used 4 or 5 options).
- No data on NA behaviour under grammar-constrained enum output.

## 4. Few-shot vs zero-shot for small models

### Takeaway
Demonstrations can help small models, but the evidence is mixed, and they bring well-documented risks that are strongest in small models: copying the demonstrated labels, majority-label and recency bias, and sensitivity to where the examples sit in the prompt. For long-label tasks, written label definitions (a codebook) matched or beat few-shot examples in the one direct comparison on local quantized models.

### Cited Findings
- Label fixation in 0.8B to 8B models (Liu, arXiv May 2026, preprint): when all demonstrations carry the same label, accuracy collapses to at most 12% across six models (Pythia, Llama, Qwen) and four tasks, even though zero-shot accuracy on the same tasks was 90 to 100%; in 4-way classification accuracy fell from 78–92% (balanced demonstrations) to 0%. The model "treats tokens occupying the label position as an exhaustive answer vocabulary": with nonsense labels it put 42–67% of probability on the demonstrated set — [In-Context Fixation](https://arxiv.org/pdf/2605.08295)
- Dose-response: Qwen3-8B accuracy dropped from 42% to 0% when the share of same-label demonstrations went from 7 of 8 to 8 of 8. Suggested defence: "append a single diverse, correctly-labeled demonstration at the end"; the paper warns against retrieval pipelines that "inadvertently produce label homogeneity" — [In-Context Fixation](https://arxiv.org/pdf/2605.08295)
- Classic biases (measured on GPT-3, 2021): models favour labels that are frequent in the prompt (majority label bias), near the end (recency bias) and common in pre-training; going from 0-shot to 1-shot can lower accuracy because the model repeats the one example's class — [Calibrate Before Use](https://arxiv.org/pdf/2102.09690)
- Label bias across 10 LLMs and 279 classification tasks: larger size, demonstrations and instruction tuning each reduce bias but "ample bias persists" (search summary only) — [Beyond Performance](https://arxiv.org/html/2405.02743v1)
- Position of the demonstration block matters: predictions and accuracy "can drift drastically" depending on where demos sit relative to system prompt and user message, in Llama3, Mistral and Qwen families (search summary only) — [Where to show Demos in Your Prompt](https://arxiv.org/html/2507.22887v1)
- Cost vs gain on Qwen3 0.6B to 4B judges: 7-shot prompting raised compute 7 to 10x for "modest gains", less than turning on thinking (<2x) — [Jayarao et al.](https://arxiv.org/pdf/2509.13332)
- Few-shot improved results "in most cases, regardless of model type" for sentiment/emotion classification, and partially recovered losses from distilled reasoning models (abstract only) — [Huang & Wang 2026](https://arxiv.org/abs/2602.24060)
- In the reliability audit of 1B to 8B models, adding 3 demonstrations was one of the perturbations that most shifted measured calibration (mean absolute shift 0.247) — [Reliability audit](https://arxiv.org/html/2605.02038v1)
- Codebook vs few-shot on local models (Mistral-7B fp16, Llama-3.1-8B fp16, Gemma-2-27B q4_0): providing the codebook improved zero-shot results on two complex multi-label datasets and "can outperform few-shot in-context learning setups"; in-context examples matched it on only one of three datasets; chain-of-thought-style examples made models "more prone to answer with labels that are not in the codebook" and greatly increased prompt size — [Just Read the Codebook!, COLING 2025](https://aclanthology.org/2025.coling-main.422.pdf)
- dottxt's advice for structured generation is to include an example matching both the task and the output structure — [dottxt blog](https://blog.dottxt.ai/say-what-you-mean.html)
- With many labels, the context cannot hold enough examples per class; retrieval of the most similar labelled examples per input is the standard workaround — [Milios et al. 2023](https://arxiv.org/abs/2309.10954)

### Inferences
- With 25 to 75 options, 2 to 5 demonstrations can cover at most a few labels, so the label-fixation and majority-label findings predict a pull toward the demonstrated labels. Zero-shot with definitions is the lower-risk default; if examples are used they should show different answers (including one "None" case), end with a varied one, and ideally be rotated or retrieved per item.
- With enum-constrained output the model cannot emit an out-of-set label, but the probability mass can still shift toward demonstrated labels, so the constraint does not remove this bias.
- Zero-shot also keeps the shared prompt prefix short and stable, which helps caching (section 7).

### Gaps
- No head-to-head zero-shot vs 2-to-5-shot study on sub-10B open models for large-label (25+) classification was found.
- The fixation paper is a single-author preprint using deliberately extreme (homogeneous) demonstrations; the size of the effect with realistic mixed demonstrations is not established.
- I could not open the "Where to show demos" and "Beyond Performance" papers in full; numbers there are not verified.

## 5. Self-consistency, permutation voting, and confidence from a local model

### Takeaway
Small-model confidences are not calibrated well enough to threshold on blind: token probabilities are usually better than self-reported ("verbalised") confidence, which is badly overconfident and coarse, but even token-probability calibration varies widely by model and prompt. Agreement across shuffled option orders is a practical, model-agnostic signal with direct evidence that unstable answers are much less accurate; any threshold needs checking on a small labelled sample.

### Cited Findings
- Reliability audit of 1B to 8B instruct models (arXiv May 2026, preprint), MMLU-Pro calibration error (ECE; lower is better), token-probability vs verbalised: Llama-3.2-3B 0.085 vs 0.625; Mistral-7B 0.125 vs 0.707; Phi-4-mini 0.192 vs 0.608; Qwen-2.5-7B 0.315 vs 0.673; Gemma-3-4B 0.497 vs 0.783. "every primary model verbally reports confidence substantially above both its accuracy and its token-probability confidence"; verbal confidence sat 60 to 78 points above accuracy. On easier benchmarks the gap was near zero — [Reliability audit](https://arxiv.org/html/2605.02038v1)
- The same audit: whether token probabilities are normalised over the label set changes ECE by 0.149 on average; verbal confidence was unparseable for some model/prompt pairs; prompt-variant spread was not predicted by parameter count ("parameter count is a poor proxy") — [Reliability audit](https://arxiv.org/html/2605.02038v1)
- Structure Tax appendix (MMLU): Llama-3.1-8B logit ECE 0.156 vs verbal 0.191 (logits "the more reliable signal for this model"), with essentially no correlation between its verbal and logit confidence (rs = -0.05); Gemma3-4B was the reverse, logit ECE 0.402 vs verbal 0.212; GPT-4o verbal and logit moderately correlated (0.44). Small models' average stated confidence was about 0.91 to 0.95 regardless of correctness — [Structure Tax](https://aclanthology.org/2026.aacl-long.209.pdf)
- Small models report coarse numbers: at least 99% of 0-to-100 scores from Qwen2.5-7B and Llama-3.1-8B were multiples of 5, and 90.6–91.4% of Llama's were multiples of 10, producing ties on 22.7–26.7% of MMLU questions — [Hanna & Feng 2026](https://arxiv.org/pdf/2608.11947)
- Ties/instability predict errors: accuracy on questions with tied top scores was 31.0–55.6% vs 64.3–97.1% on untied questions — [Hanna & Feng 2026](https://arxiv.org/pdf/2608.11947)
- Order instability is common in small models (answer changes across 4 rotations on 54.74% of MMLU questions for Llama-3.1-8B, 31.23% for Qwen2.5-7B), and voting over rotations raises accuracy modestly (see section 2) — [Hanna & Feng 2026](https://arxiv.org/pdf/2608.11947)
- Token-probability confidence degrades with list length: probability on the correct answer fell from 0.88 to 0.44 (Llama-3.1-8B) as options grew from 5 to 160 — [Lin et al. 2026](https://arxiv.org/html/2609.32809)
- For permutation-based aggregation, sampling temperature was found ineffective as a source of diversity, while shuffling the list worked; for single-answer outputs the aggregation "simplifies to taking the majority vote" (Tang et al., listwise ranking; search summary) — [Found in the Middle: Permutation Self-Consistency](https://arxiv.org/html/2310.07712v2)
- Self-consistency CoT on classification costs about 8x to 13x the tokens of direct answering for gains of 1 to 3 points on large models and mixed results on small ones — [TextReasoningBench](https://arxiv.org/html/2603.19558v1)
- Consistency under perturbation as a confidence feature (paraphrasing, reordering) improved AUROC "over 10% in some cases" over the paper's baselines (search summary only; not a direct comparison with logprobs) — [arXiv 2406.04370](https://www.arxiv.org/pdf/2406.04370v4)
- Protocol sensitivity: on Llama-3-8B, Mistral-7B and Qwen-2.5-7B the verbalised-vs-token calibration gap depends heavily on how token probabilities are read (search snippet only) — [Kim & Kang 2026](https://arxiv.org/abs/2605.27752)
- Getting probabilities locally: Ollama's chat API exposes `logprobs` and `top_logprobs` (OpenAPI spec and client libraries); a third-party classifier backend states this needs Ollama 0.12 or later and notes that with a JSON schema the label is wrapped in JSON structural tokens, which complicates reading per-token probabilities — [Ollama OpenAPI](https://docs.ollama.com/openapi.yaml); [ollama-classifier backend docs](https://ollama-classifier.readthedocs.io/en/latest/_modules/ollama_classifier/backends/ollama.html)
- llama.cpp server: `n_probs` returns the top-N token probabilities per generated token; with greedy sampling "token probabilities are still being calculated via a simple softmax of the logits without considering any other sampler settings"; `post_sampling_probs` instead returns probabilities "after applying sampling chain" — [llama.cpp server README](https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/tools/server/README.md)

### Inferences
- With temperature 0, repeating the identical call gives no information (apart from backend nondeterminism), so "self-consistency" in this design has to come from varying the input: shuffled option order and/or a paraphrased question. Agreement across 3 to 5 shuffles gives both a debiased answer and a confidence signal (unanimous vs split).
- For an enum of long multi-token option names, a single "answer probability" is awkward: the first token of the answer may be shared by several options, and by default llama.cpp's reported probabilities ignore the grammar. A workable reading is the probability of the first distinguishing token(s), renormalised over valid options, or mapping options to short unique codes just for the scoring pass (which reintroduces label-token bias). This is my inference from the two runtimes' documented behaviour, not a tested recipe.
- Verbalised confidence from small models should not be used for thresholds: it is near-constant at 0.9+ and comes in steps of 5 or 10.
- Whatever signal is used, the threshold has to be set empirically per model on a labelled sample, since calibration differs by model family in opposite directions (Llama vs Gemma above).

### Gaps
- No selective-prediction study (accuracy vs coverage when thresholding) on small local models for many-option classification was found.
- No authoritative Ollama documentation page was read that confirms how `logprobs` behaves together with `format` and `think: false`; the version floor (0.12) comes from a third-party package.
- No direct AUROC comparison of permutation-agreement vs logprob confidence on small models was found.

## 6. One item per call vs batching; one focused question vs reviewing a whole structure

### Takeaway
The batching evidence I found is from hosted production models or does not name small open models, and there batches up to roughly 100 simple items cost under 2 points; for small models with 2k to 8k contexts there is little direct evidence, and the long-option-list results imply that adding more to the prompt is where small models degrade first. One item per call is the conservative choice and also the one that keeps option-order control and per-item confidence simple.

### Cited Findings
- BatchPrompt (ICLR 2024; models not checked by me, paper not opened): naive batching degrades accuracy as batch size grows and the same item can get different answers depending on its position in the batch; permutation plus majority voting restored parity with single-item prompting at batch size 32 on BoolQ, QQP and RTE (search summary) — [BatchPrompt](https://arxiv.org/html/2309.00384v3)
- "Evaluating LLMs with Multiple Problems at once": LLMs handled multiple same-type classification problems per prompt with "comparable or even superior performance", up to 100 problems per prompt (search summary) — [arXiv 2406.10786](https://arxiv.org/html/2406.10786v3)
- Social-science annotation study (Pipal et al., arXiv Apr 2026; eight production LLMs, 3,962 tweets, batch sizes 1 to 1,000; abstract only): "Six of eight models maintained accuracy within 2 pp of the single-item baseline" through batch size 100; stacking up to 10 coding dimensions in one prompt was comparable to single-variable coding; degradation was "driven by task complexity rather than prompt length". Small/open models are not mentioned in the abstract — [Pipal et al. 2026](https://arxiv.org/abs/2604.03684)
- Routing study: accuracy is stable at small batch sizes but "drops sharply beyond a task-dependent point" (search snippet only) — [arXiv 2605.28268](https://arxiv.org/pdf/2605.28268)
- For small models, the comparable evidence is that more candidates in one prompt hurt far more than for large models (Phi-4-mini 88.0% to 28.7% vs Qwen3-30B 99.3% to 91.2% from 5 to 160 candidates), and that this is not a pure context-length effect — [Lin et al. 2026](https://arxiv.org/html/2609.32809)
- Complex multi-step reasoning structures (tree/graph-of-thought) frequently hurt small models on classification, e.g. GPT-4o-mini AG News F1 82.75 to 47.95 under tree-of-thought — [TextReasoningBench](https://arxiv.org/html/2603.19558v1)
- Context limits matter for local models: Gemma-2-27B has an 8k window, and in the codebook study the two smaller models (7B, 8B) "benefit more from concise" codebooks while the 27B model was robust to longer ones — [Just Read the Codebook!](https://aclanthology.org/2025.coling-main.422.pdf)

### Inferences
- The batching literature's "safe up to about 100 items" result should not be transferred to 4B-to-12B local models: it was measured on hosted models with large contexts and simple label sets. With 25 to 75 options already occupying much of a 2k-to-8k context, batching several items would lengthen the prompt, add within-batch position effects, and make shuffling and per-item confidence harder.
- "Review this whole structure and tell me what is wrong" is an open-ended, multi-decision task; nothing I found measures it directly on small models, but the consistent pattern (focused classification works, compound reasoning structures hurt small models) supports decomposing into one focused question per call.
- One-item-per-call costs more prompt tokens overall, which is largely recovered by prefix caching if the shared part comes first (section 7).

### Gaps
- No study found of batch size vs accuracy on sub-30B local models, or at 2k to 8k context lengths.
- No study found comparing "one focused question" with "holistic review of a structure" for small models; the claim above is an inference.
- The full Pipal et al. paper (which models degraded) was not read.

## 7. Definitions / rules preambles, instruction placement, and prefix caching

### Takeaway
Short, concrete label definitions generally help classification and are more token-efficient than examples, but small models comply only partly and do better with concise rules than long ones. For layout: put the stable task description and rules first, the item-specific question last; this is both the best-measured layout for 3B-to-4B models and the cache-friendly one.

### Cited Findings

**Do definitions and rules help?**
- Codebook LLMs (Halterman and Keith, 2024): with Mistral-7B-Instruct, restructured codebooks gave "modest gains in zero-shot performance but the model still struggles to comply with the constraints of the codebooks"; instruction-tuning on one dataset did far more (0.76 vs 0.53 micro-F1). The authors warn that LLMs may rely on what a label name meant in pre-training instead of attending to the supplied definition (search summary) — [Codebook LLMs](https://arxiv.org/html/2407.10747v1)
- Just Read the Codebook! (COLING 2025; Mistral-7B, Llama-3.1-8B, Gemma-2-27B q4): codebook information improved zero-shot performance; Gemma-2-27B "benefited the most" and "was able to follow constraints, even with elaborate label instructions"; "Both smaller models benefit more from concise" codebooks "but benefit nonetheless". Codebook text was "equally or more token-efficient" than few-shot examples — [Just Read the Codebook!](https://aclanthology.org/2025.coling-main.422.pdf)
- GoLLIE: annotation guidelines improve zero-shot information extraction; without them the baseline lacks the information to separate similar labels (search summary; fine-tuned model) — [GoLLIE](https://arxiv.org/pdf/2310.03668)
- Concept-definition-only prompts let instruction-tuned models reach agreement comparable to expert annotators in one study (search summary) — [Can LLMs Follow Concept Annotation Guidelines?](https://arxiv.org/pdf/2311.08704)
- On small Qwen3 judges, adding a concise rubric was the most efficient non-thinking augmentation, often beating in-context examples, and most effective of all in the safety category — [Jayarao et al.](https://arxiv.org/pdf/2509.13332)
- An explicit instruction to avoid option bias did not reduce selection bias (gpt-3.5): simple prompt rules do not fix systematic biases — [Zheng et al. 2024](https://arxiv.org/html/2309.03882v4)

**Placement**
- "Describe the Task First, Ask Last?" (Ma, NeurIPS 2026 long-context workshop; three open 3B-to-4B models; abstract only): putting the question before the document was "the clear failure" (-18.3 and -25.0 retrieval points on the two models not at ceiling; -10.7 on LongBench vs question-last). A query-agnostic task description before the document raised LongBench by 4.3 points over question-last; an irrelevant preamble of the same length did not. Repeating the question on both sides gained at most 4.2 points (not significant) and cost 6.9x the prefill time for eight questions over a 16k-token document. Best layout: describe the task first, ask last — [Ma 2026](https://neurips.cc/virtual/2026/173799)
- In the 1B-to-8B reliability audit, reordering the instruction relative to the input lowered accuracy on 10 of 10 AG News and SST-2 cells, by up to 0.471 for some small models, with little effect on reasoning benchmarks (search summary of the paper) — [Reliability audit](https://arxiv.org/pdf/2605.02038)
- Placing context before the question and options beat the reverse by over 14 points in one 2026 multiple-choice study (search snippet only) — [arXiv 2601.14152](https://arxiv.org/html/2601.14152)

**Prefix caching**
- Exact prefix caching reuses the computed state only for the unchanged leading part of the prompt, so question-last layouts are cache-friendly and question-first breaks reuse — [Ma 2026](https://neurips.cc/virtual/2026/173799)
- llama.cpp server: `cache_prompt` defaults to `true` (reuse of the common prefix from the previous request); the docs warn that because logits "are **not** guaranteed to be bit-for-bit identical for different batch sizes", enabling it "can cause nondeterministic results" — [llama.cpp server README](https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/tools/server/README.md)
- Ollama recommends also passing the JSON schema as text in the prompt "to ground the model's response" — [Ollama structured outputs](https://docs.ollama.com/capabilities/structured-outputs.md)

### Inferences
- A short preamble of definitions is supported, with two cautions for small models: keep it concise (7B-to-8B models did better with short codebooks), and do not expect rules to override strong priors (label names the model "already knows", the pull toward a listed option, position bias).
- Recommended order for a cache-friendly, accuracy-friendly prompt: (1) fixed task description and rules, (2) content shared across many questions, (3) the per-question item and its options last. Note the tension with shuffling: if the option list is reshuffled per call, everything from the option list onward is not cacheable, so the shuffled part should come after the stable part.
- Small backend nondeterminism from prompt caching means "temperature 0" on llama.cpp-based runtimes is not strictly reproducible; borderline answers may flip between runs.

### Gaps
- Ma 2026 is a single-author workshop abstract; model names and tables were not available.
- No study found of whether a definitions preamble specifically reduces the "None of the above" bias or long-list errors.
- No measurement found of how Ollama's own prompt caching behaves across requests with a shared prefix (only llama.cpp's server documentation was read).

## 8. Official guidance from model makers and runtimes

### Takeaway
Runtime docs support the mechanical parts of the design (schema-constrained output, temperature 0, schema echoed in the prompt, greedy decoding when thinking is off) and are silent on its accuracy trade-offs; model makers ship small models with reasoning on by default and say turning it off costs some accuracy on harder prompts.

### Cited Findings

**Ollama**
- Pass a JSON schema in `format`; "Lower the temperature (e.g., set it to `0`) for more deterministic completions"; it is "ideal to also pass the JSON schema as a string in the prompt to ground the model's response"; define schemas with Pydantic or Zod so outputs can be validated — [Ollama structured outputs](https://docs.ollama.com/capabilities/structured-outputs.md)
- "Ollama's cloud currently does not support structured outputs." — [Ollama structured outputs](https://docs.ollama.com/capabilities/structured-outputs.md)
- Thinking: the `think` field accepts `true`, `false`, `null` (model default) or a named level string listed under `thinking.values` in `/api/show`; with `false`, "Models that can't disable thinking use their lowest supported level instead"; thinking is returned separately in `message.thinking`. The page does not describe how thinking interacts with `format` — [Ollama thinking](https://docs.ollama.com/capabilities/thinking)
- `logprobs` and `top_logprobs` exist on the chat endpoint — [Ollama OpenAPI](https://docs.ollama.com/openapi.yaml)

**llama.cpp**
- Grammars (GBNF) can be passed as `grammar`; a `json_schema` field is accepted on completion endpoints and inside `response_format` on `/chat/completions`; schema support has limits (e.g. `pattern` must start with `^` and end with `$`) and third-party guidance says unsupported keywords are ignored, so validate the parsed output — [llama.cpp GBNF guide](https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/grammars/README.md); [llama.cpp server README](https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/tools/server/README.md)
- Server flags for reasoning models: `--reasoning-format` ("controls whether thought tags are allowed and/or extracted from the response"), `--reasoning-budget N` ("token budget for thinking"), `--chat-template-kwargs` — [llama.cpp server README](https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/tools/server/README.md)
- `n_probs`, `post_sampling_probs`, `cache_prompt` behaviour as quoted in sections 5 and 7 — [llama.cpp server README](https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/tools/server/README.md)

**Google Gemma**
- Gemma 3 and earlier instruction-tuned models support only `user` and `model` roles; there is no system role, so system-level instructions go at the start of the first user turn — [Gemma formatting and system instructions](https://ai.google.dev/gemma/docs/core/prompt-structure)
- Gemma 4 supports system instructions; thinking is activated with a `<|think|>` control token inside the system instruction; previous-turn thoughts must be stripped from history; a "LOW" thinking instruction reduces thinking tokens by about 20% — [Gemma 4 prompt formatting](https://ai.google.dev/gemma/docs/core/prompt-formatting-gemma4)

**NVIDIA Nemotron**
- Nemotron-Nano-9B-v2: reasoning is controlled in the system prompt with `/think` (default) or `/no_think`; recommended sampling is temperature 0.6, top_p 0.95 with reasoning on and greedy search with reasoning off; allow 1024 or more new tokens when reasoning — [NVIDIA-Nemotron-Nano-9B-v2 model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-Nano-9B-v2)
- Nemotron 3 Nano 30B-A3B (30B total, about 3.5B active per token): `enable_thinking` defaults to true; reasoning on uses temperature 1.0, top_p 1.0; reasoning-off example uses greedy decoding; turning reasoning off brings "a slight decrease in accuracy for harder prompts that require reasoning"; post-training included structured outputs and tool calling. Benchmarks are reported with reasoning on only — [NVIDIA Nemotron 3 Nano docs](https://docs.api.nvidia.com/nim/reference/nvidia-nemotron-3-nano-30b-a3b)

**dottxt / Outlines (practitioner guidance from a constrained-decoding vendor)**
- Use the instruct chat template, put the schema and a matching example in the prompt, and place reasoning before the answer — [dottxt blog](https://blog.dottxt.ai/say-what-you-mean.html)

**OpenAI / Anthropic**
- A forum post quoting OpenAI's structured-outputs guide says outputs are produced in the same order as the keys in the schema, which is what makes "reasoning field first" work; another user reported order not being preserved (second-hand forum sources, not the official docs) — [OpenAI community thread](https://community.openai.com/t/key-ordering-issue-in-openai-structured-outputs-despite-specified-sequence-in-json-schema/995040.md)
- A Google developer forum thread reports the Gemini API ordering structured-output fields alphabetically unless told otherwise (forum source) — [Google AI developer forum](https://discuss.ai.google.dev/t/output-order-in-structured-outputs/53765)

### Inferences
- The design's mechanics (enum schema, temperature 0, greedy decoding with thinking off) match what Ollama, llama.cpp and NVIDIA document. Two small alignments to check: whether the schema or the allowed option names also appear as text in the prompt (Ollama recommends it; with an enum of 25 to 75 names the listed options serve this purpose), and that model-specific thinking switches are honoured (`/no_think`, `enable_thinking`, or Ollama's `think: false`, which some models downgrade to "lowest level" rather than off).
- Field order in a grammar-constrained local runtime follows the grammar, so if a `reason` field is added it must be declared before `answer` and the runtime must preserve property order; this should be confirmed by inspecting actual output.
- Model makers' own defaults (reasoning on; sampling at 0.6 to 1.0 when reasoning) differ from temperature 0 with thinking off; they explicitly pair greedy decoding with reasoning off, so the design's combination is the documented one for that mode.

### Gaps
- I did not find or read official OpenAI or Anthropic documentation pages on field ordering or enum classification; the OpenAI statement is second-hand.
- No official guidance found from Ollama, llama.cpp, Google or NVIDIA on long enum lists, "None" options, or how many options are reasonable.
- No Gemma 3n-specific prompting page was found.
- The llama.cpp README's OpenAI-compatible `logprobs` section and how probabilities interact with grammars were not in the portion read.
