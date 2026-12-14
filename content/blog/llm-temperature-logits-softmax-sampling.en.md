Have you ever wondered what actually happens inside an LLM when you change its temperature?

Most of us learned the short version: low temperature is deterministic, high temperature is creative. It's a handy rule of thumb, but it hides the mechanism, and the mechanism is what you need when an extraction pipeline returns a different JSON shape on the tenth run, or when a brainstorming assistant keeps suggesting the same three ideas.

Temperature doesn't make a model more imaginative. It adds no knowledge and doesn't change what the model "thinks." It is a single number that rescales the model's raw scores before they become probabilities. What people call creativity is a side effect of the next step, when one token is drawn from that reshaped distribution.

To see why, we'll follow one token from the model's output layer to the text you read. The path has four stops: logits, softmax, temperature scaling, and sampling.

## 1. Logits: the model's raw scores

At every generation step, an LLM reads the context so far and produces one number for every token in its vocabulary. These numbers are logits. In a decoder-only transformer, the final hidden state at the last position is multiplied by an output projection (often called the language-modeling head). The result is a vector as long as the vocabulary, typically tens of thousands to a few hundred thousand entries.

Logits are not probabilities. They are unbounded real numbers:

- They can be positive, negative, or zero.
- They don't sum to 1, or to anything in particular.
- Only their differences matter. Adding the same constant to every logit leaves the final probabilities unchanged.

What they do tell you is preference: a higher logit means the model rates that token as a better continuation in this context.

Take the prompt "The sky is…". Below are five candidate tokens with illustrative logits. The numbers were chosen to keep the math easy to follow; they are not outputs from a real model.

| Token     | Logit |
|-----------|------:|
| blue      |   8.0 |
| beautiful |   5.0 |
| gray      |   3.0 |
| green     |   1.0 |
| computer  |  -2.0 |

"blue" is strongly preferred, "beautiful" and "gray" are plausible, "green" is unlikely, and "computer" makes almost no sense here, so it gets a negative score. But we still can't say *how likely* "blue" is. For that we need softmax.

<figure>
<a href="/projects/llm-temperature/02_logits.png" target="_blank" rel="noopener"><img src="/projects/llm-temperature/02_logits.png" alt="Diagram: the prompt &quot;The sky is…&quot; flows into an LLM box, which outputs five tokens with logits: blue +8.0, beautiful +5.0, gray +3.0, green +1.0, computer −2.0, shown as horizontal bars around a zero line." width="1920" height="1080" loading="lazy" decoding="async"></a>
<figcaption>An LLM assigns a raw score, a logit, to every candidate next token. Values are illustrative.</figcaption>
</figure>

## 2. Softmax: turning scores into probabilities

Softmax converts a vector of logits into a probability distribution:

<div class="blog-math">
<math display="block"><mrow><mrow><mi>P</mi><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>)</mo></mrow></mrow><mo>=</mo><mfrac><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>)</mo></mrow></mrow><mrow><munder><mo movablelimits="true">Σ</mo><mi>j</mi></munder><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><msub><mi>x</mi><mi>j</mi></msub><mo>)</mo></mrow></mrow></mrow></mfrac></mrow></math>
</div>

Reading it piece by piece:

- <math><msub><mi>x</mi><mi>i</mi></msub></math> is the logit of the token we care about.
- <math><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>)</mo></mrow></mrow></math> is e (≈ 2.718) raised to that logit. This makes every value positive, keeps the ranking intact, and stretches the gaps: each extra point of logit multiplies the result by about 2.7.
- <math><mrow><msub><mo>Σ</mo><mi>j</mi></msub><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><msub><mi>x</mi><mi>j</mi></msub><mo>)</mo></mrow></mrow></mrow></math> is the sum of those exponentials over all candidate tokens. Every token shares this same denominator.
- Dividing by that sum is the normalization step. Each result lands between 0 and 1, and because every token is divided by the same total, the results add up to exactly 1.

The output is a probability distribution: one non-negative number per token, summing to 1.

Applied to our five tokens (normalizing over these five only to keep the example readable; values rounded):

| Token     | Logit | exp(logit) | Probability |
|-----------|------:|-----------:|------------:|
| blue      |   8.0 |   2,980.96 |      94.56% |
| beautiful |   5.0 |     148.41 |       4.71% |
| gray      |   3.0 |      20.09 |       0.64% |
| green     |   1.0 |       2.72 |       0.09% |
| computer  |  -2.0 |       0.14 |      0.004% |
| **Sum**   |       |   3,152.31 |        100% |

Two details are worth noticing.

First, a 3-point gap in logits ("blue" vs. "beautiful") becomes a 20× gap in probability, because e³ ≈ 20.1. Softmax isn't a linear rescaling; it amplifies differences. More generally, the ratio between any two tokens' probabilities is <math><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>−</mo><msub><mi>x</mi><mi>j</mi></msub><mo>)</mo></mrow></mrow></math>. Keep that in mind: it is the key to understanding temperature.

Second, the negative logit for "computer" didn't produce a negative probability. It produced a very small positive one. Softmax never assigns exactly zero to any token, which is why a model can, in principle, generate something unlikely.

<figure>
<a href="/projects/llm-temperature/03_softmax.png" target="_blank" rel="noopener"><img src="/projects/llm-temperature/03_softmax.png" alt="Four-column diagram: logits, their exponentials (2,980.96; 148.41; 20.09; 2.72; 0.14), each divided by the sum 3,152.31, and the resulting probabilities 94.56%, 4.71%, 0.64%, 0.09% and 0.004%." width="1920" height="1080" loading="lazy" decoding="async"></a>
<figcaption>Softmax exponentiates each logit and divides by the shared sum, producing probabilities that add up to 100%.</figcaption>
</figure>

## 3. Temperature: reshaping the distribution before softmax

Temperature is applied to the logits before softmax:

<div class="blog-math">
<math display="block"><mrow><mrow><mi>P</mi><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>)</mo></mrow></mrow><mo>=</mo><mrow><mi>Softmax</mi><mrow><mo>(</mo><mrow><msub><mi>logit</mi><mi>i</mi></msub><mo>/</mo><mi>T</mi></mrow><mo>)</mo></mrow></mrow><mo>=</mo><mfrac><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><mrow><msub><mi>x</mi><mi>i</mi></msub><mo>/</mo><mi>T</mi></mrow><mo>)</mo></mrow></mrow><mrow><munder><mo movablelimits="true">Σ</mo><mi>j</mi></munder><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><mrow><msub><mi>x</mi><mi>j</mi></msub><mo>/</mo><mi>T</mi></mrow><mo>)</mo></mrow></mrow></mrow></mfrac></mrow></math>
</div>

T is a positive number. Every logit is divided by T, then softmax runs exactly as before. Nothing else changes: same weights, same forward pass, same logits.

Why does such a small step matter so much? Go back to the ratio between two tokens. With temperature it becomes:

<div class="blog-math">
<math display="block"><mrow><mfrac><mrow><mi>P</mi><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>)</mo></mrow></mrow><mrow><mi>P</mi><mrow><mo>(</mo><msub><mi>x</mi><mi>j</mi></msub><mo>)</mo></mrow></mrow></mfrac><mo>=</mo><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><mrow><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>−</mo><msub><mi>x</mi><mi>j</mi></msub><mo>)</mo></mrow><mo>/</mo><mi>T</mi></mrow><mo>)</mo></mrow></mrow></mrow></math>
</div>

- **T < 1:** dividing by T enlarges every gap between logits. Softmax then exaggerates those larger gaps, and probability piles onto the top tokens.
- **T = 1:** the logits are untouched, and you get the model's original distribution.
- **T > 1:** dividing by T shrinks the gaps. The exponentials move closer together, and probability spreads toward lower-ranked tokens.

Here is the same "The sky is…" example at three temperatures: first the adjusted logits, then the resulting probabilities (rounded; each column sums to ≈ 100%).

**Adjusted logits**

| Token     | logit ÷ 0.5 | logit ÷ 1.0 | logit ÷ 2.0 |
|-----------|------------:|------------:|------------:|
| blue      |        16.0 |         8.0 |         4.0 |
| beautiful |        10.0 |         5.0 |         2.5 |
| gray      |         6.0 |         3.0 |         1.5 |
| green     |         2.0 |         1.0 |         0.5 |
| computer  |        -4.0 |        -2.0 |        -1.0 |

**Resulting probabilities**

| Token     | P at T = 0.5 | P at T = 1.0 | P at T = 2.0 |
|-----------|-------------:|-------------:|-------------:|
| blue      |       99.75% |       94.56% |       74.51% |
| beautiful |        0.25% |        4.71% |       16.62% |
| gray      |       0.005% |        0.64% |        6.12% |
| green     |     <0.001% |        0.09% |        2.25% |
| computer  |     <0.001% |       0.004% |        0.50% |
| **Sum**   |      ≈ 100% |       ≈ 100% |       ≈ 100% |

Look at the gap between "blue" and "beautiful": about 403× at T = 0.5, 20× at T = 1.0, and only 4.5× at T = 2.0. Same model, same logits, three very different distributions.

Two limits help build intuition. As T approaches 0, the distribution collapses onto the highest logit, and sampling becomes equivalent to always taking the top token. Dividing by zero is undefined, so APIs and libraries handle T = 0 as a special case: greedy decoding. As T grows very large, every scaled logit approaches zero and the distribution approaches uniform, so the model's preferences stop mattering.

Valid ranges differ by provider. OpenAI's Chat Completions API, for example, accepts 0 to 2 with a default of 1, while Hugging Face Transformers falls back to 1.0 when a model's generation config doesn't set a value.

<figure>
<a href="/projects/llm-temperature/04_temperature.png" target="_blank" rel="noopener"><img src="/projects/llm-temperature/04_temperature.png" alt="Three bar charts on identical 0–100% axes. At T = 0.5, blue holds 99.75%. At T = 1.0, blue holds 94.56%. At T = 2.0, blue drops to 74.51% and beautiful rises to 16.62%." width="1920" height="1080" loading="lazy" decoding="async"></a>
<figcaption>The same logits at T = 0.5, 1.0 and 2.0. Lower temperature concentrates probability; higher temperature spreads it.</figcaption>
</figure>

## 4. Why temperature affects randomness: distribution vs. selection

A probability distribution isn't text yet. Something still has to choose one token, and that step is called decoding. Temperature shapes the distribution; the decoding strategy turns it into a choice. Mixing up those two steps causes most of the confusion about temperature.

Consider a simpler, illustrative distribution:

- Token A: 70%
- Token B: 20%
- Token C: 10%

**Greedy decoding** takes the argmax: it always selects Token A. Run it a thousand times and you get Token A a thousand times, as long as the logits come out identical on each run. Greedy decoding is deterministic by construction.

**Sampling** treats the distribution as a weighted die. Picture the interval from 0 to 1 split into segments: [0, 0.70) for A, [0.70, 0.90) for B, and [0.90, 1.0) for C. Draw a uniform random number u. If u = 0.82, the model emits Token B, even though A was the most likely option. Over 1,000 draws you'd see roughly 700 A, 200 B and 100 C.

That is why a sampling model doesn't necessarily pick the highest-probability token, and the effect compounds. If the top token had 70% probability at each of 50 steps, the chance of taking the top token every time would be 0.7⁵⁰, roughly 2 in 100 million. Two sampled responses diverge early and keep diverging, because every later token is conditioned on the ones before it.

Temperature matters here because it sets the width of those segments. At T = 0.5 in the sky example, "blue" covers 99.75% of the interval, so sampling behaves almost like greedy decoding. At T = 2.0, "blue" covers about 75% and the other tokens share the rest, so repeated runs produce noticeably different text.

One consequence is easy to miss: dividing every logit by the same positive T preserves their order. The highest logit stays the highest. So with greedy decoding, moving temperature from 0.3 to 1.5 doesn't change the selected token, assuming the logits themselves stay the same. Temperature only matters when you sample. Hugging Face Transformers reflects this: it uses greedy decoding unless `do_sample=True`.

In practice, sampling is usually combined with truncation. **Top-k** keeps only the k most likely tokens, and **top-p** (nucleus sampling) keeps the smallest set whose probabilities add up to at least p. Both cut off the long tail of unlikely tokens before the draw.

<figure>
<a href="/projects/llm-temperature/05_greedy_vs_sampling.png" target="_blank" rel="noopener"><img src="/projects/llm-temperature/05_greedy_vs_sampling.png" alt="Flow diagram: a distribution of Token A 70%, B 20%, C 10% feeds a decoding choice. The greedy branch always picks A. The sampling branch shows a 0-to-1 bar split into A, B and C segments, with a random draw at 0.82 selecting B." width="1920" height="1080" loading="lazy" decoding="async"></a>
<figcaption>Greedy decoding always takes the top token; sampling draws from the distribution, so lower-probability tokens are sometimes chosen.</figcaption>
</figure>

## 5. Using temperature in real applications

Once you see temperature as a distribution-shaping parameter, choosing a value becomes an engineering decision rather than a mood setting. The question is how much variation your task can tolerate, and whether variation has any value. These are illustrative starting points, not universal recommendations:

| Use case                   | Suggested starting T | Reason                      |
|----------------------------|---------------------:|-----------------------------|
| Structured data extraction |              0.1–0.2 | More consistent outputs     |
| Text classification        |                0–0.2 | Less output variation       |
| Code generation            |              0.2–0.5 | More conservative responses |
| Customer support           |              0.3–0.7 | Balanced responses          |
| Brainstorming              |              0.8–1.2 | More diverse ideas          |
| Creative writing           |              0.8–1.5 | More variation              |

The right value depends on more than the task name:

- **The model.** Two models can produce very differently shaped distributions for the same prompt, so the same T can feel conservative on one and loose on another. Post-training also changes how peaked a model's distributions are.
- **The rest of the sampling configuration.** Temperature interacts with top-k, top-p and repetition penalties. OpenAI's API reference, for instance, recommends adjusting temperature or top_p, but not both.
- **The provider.** Some hosted models restrict or fix sampling parameters, so check the documentation for the exact model you use.
- **The task's tolerance for error.** If outputs are validated (a JSON schema, unit tests, a classifier), you can afford more variation because you can retry. If a person reads a single response, consistency usually matters more.

The dependable approach is empirical: build a small evaluation set, run each candidate temperature several times per input, and measure both quality and variance. Temperature is a hyperparameter, so tune it like one.

## 6. Five misconceptions worth retiring

1. **"Temperature controls creativity."** It controls how concentrated the probability distribution is. Higher values make lower-ranked tokens more likely to be sampled, which can look like creativity and can just as easily look like errors. The model gains no new ideas; it becomes less committed to its top choice.
2. **"Temperature 0 guarantees correct answers."** Greedy decoding returns the model's most likely token at each step, not the correct one. If the model is confidently wrong, T = 0 makes it consistently wrong. Even consistency isn't fully guaranteed: Thinking Machines Lab showed that inference servers can return different completions for the same prompt at temperature 0, because numerical results shift with batch size and server load.
3. **"Logits are probabilities."** Logits are unnormalized scores. They can be negative, they don't sum to 1, and they become probabilities only after softmax.
4. **"Higher temperature always produces better answers."** It produces more varied answers. For factual, structured or safety-sensitive tasks, more variety usually means more ways to be wrong, and very high values push probability onto tokens the model itself rates poorly, which hurts coherence.
5. **"Softmax selects the next token."** Softmax only produces the distribution. Selection happens afterward, through greedy decoding, sampling, or a variant such as top-k or top-p.

## 7. The complete generation pipeline

Put together, one generation step looks like this:

```
USER PROMPT
   ↓
LLM / TRANSFORMER
   ↓
LOGITS
   ↓
TEMPERATURE SCALING (logits / T)
   ↓
SOFTMAX
   ↓
PROBABILITY DISTRIBUTION
   ↓
SAMPLING / DECODING
   ↓
NEXT TOKEN
   ↓
REPEAT
```

1. The prompt is tokenized and passed through the transformer.
2. The model produces one logit per vocabulary token.
3. Every logit is divided by the temperature T.
4. Softmax converts the scaled logits into a probability distribution.
5. A decoding strategy picks one token: greedy, plain sampling, or sampling restricted by top-k or top-p.
6. The chosen token is appended to the context.
7. The loop repeats until the model emits a stop token or reaches a length limit.

Temperature touches exactly one step in that loop. It never changes the model's weights or what the model knows; it changes how sharply the model's preferences are expressed at the moment of selection.

<figure>
<a href="/projects/llm-temperature/06_pipeline.png" target="_blank" rel="noopener"><img src="/projects/llm-temperature/06_pipeline.png" alt="Eight-step loop: user prompt, LLM, logits, temperature, softmax, probabilities, sampling or decoding, next token, with a dashed arrow back to the start labeled &quot;repeat until stop token or max length&quot;." width="1920" height="1080" loading="lazy" decoding="async"></a>
<figcaption>One generation step, repeated: temperature acts on the logits before softmax; decoding makes the actual choice.</figcaption>
</figure>

## Final thoughts

Temperature is often described as a personality dial. It's more accurate, and more useful, to treat it as a scaling factor on logits whose effect shows up only when you sample.

That distinction changes engineering decisions. When an agent produces inconsistent tool calls, you can ask whether the cause is the sampling configuration or genuine model uncertainty: competing tokens whose logits sit close together, which no temperature setting resolves. When a RAG pipeline drifts from its sources, lowering temperature can reduce variance, but it won't fix retrieval or grounding. When a stakeholder asks for "deterministic output," you can explain what T = 0 guarantees, what it doesn't, and what else belongs in a production setup: structured output constraints, validation, retries, and fixed seeds where the provider supports them.

The math fits on one line. Knowing it is what lets you reason about model behavior instead of guessing at it.

## References and further reading

1. Hugging Face, [*Generation strategies*](https://huggingface.co/docs/transformers/generation_strategies), Transformers documentation: greedy search and multinomial sampling with `do_sample`.
2. Hugging Face, [*Generation* (GenerationConfig reference)](https://huggingface.co/docs/transformers/main_classes/text_generation): temperature, do_sample, top_k and top_p, with their defaults.
3. Patrick von Platen, [*How to generate text: using different decoding methods for language generation with Transformers*](https://huggingface.co/blog/how-to-generate), Hugging Face blog (2020): greedy search, sampling, temperature, top-k, top-p.
4. Dan Jurafsky and James H. Martin, [*Speech and Language Processing*, 3rd ed. draft, Chapter 7 "Transformers and Pretraining"](https://web.stanford.edu/~jurafsky/slp3/7.pdf), §7.6 Decoding: greedy decoding, random sampling, temperature sampling, top-k and top-p.
5. Ian Goodfellow, Yoshua Bengio and Aaron Courville, [*Deep Learning*](https://www.deeplearningbook.org/contents/mlp.html) (MIT Press, 2016), §6.2.2.3 "Softmax Units for Multinoulli Output Distributions".
6. OpenAI, [*API reference: Create chat completion*](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create): temperature from 0 to 2, default 1; adjust temperature or top_p, not both.
7. Geoffrey Hinton, Oriol Vinyals and Jeff Dean, [*Distilling the Knowledge in a Neural Network*](https://arxiv.org/abs/1503.02531) (2015): softmax with temperature, where a higher T gives a softer distribution.
8. Ari Holtzman, Jan Buys, Li Du, Maxwell Forbes and Yejin Choi, [*The Curious Case of Neural Text Degeneration*](https://arxiv.org/abs/1904.09751) (2019): decoding strategy strongly affects output quality; introduces nucleus (top-p) sampling.
9. Horace He and Thinking Machines Lab, [*Defeating Nondeterminism in LLM Inference*](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/) (2025): why temperature 0 is not deterministic in practice.
