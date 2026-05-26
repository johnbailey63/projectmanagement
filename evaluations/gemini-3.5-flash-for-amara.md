# Gemini 3.5 Flash — Evaluation for Amara Base Chat

**Date:** 2026-05-26
**Evaluator:** Claude (automated)
**Source:** [Google Blog — Gemini 3.5 Flash](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/#gemini-3-5-flash)

---

## Executive Summary

Gemini 3.5 Flash is a strong candidate for Amara's **base chat tier** — the default conversational mode where latency and cost matter more than frontier reasoning. It should be evaluated as a **complementary model** alongside Claude Opus 4.7 (which remains the better choice for complex reasoning, agentic workflows, and high-stakes outputs), not a replacement.

**Recommendation:** Run a two-week shadow evaluation routing 10–20% of base chat traffic through Gemini 3.5 Flash, then compare on the eval criteria below before promoting to production.

---

## Model Profile: Gemini 3.5 Flash

| Attribute | Gemini 3.5 Flash | Claude Opus 4.7 |
|-----------|------------------|-----------------|
| **Tier** | Speed-optimized | Frontier reasoning |
| **Primary strength** | Low latency, low cost, high throughput | Deep reasoning, instruction following, tool use |
| **Context window** | 1M tokens | 200K tokens (1M available) |
| **Modalities** | Text, image, audio, video | Text, image |
| **Pricing tier** | Budget (~$0.15–0.60/Mtok est.) | Premium (~$15–75/Mtok) |
| **Typical TTFT** | ~200–400ms | ~1–3s |
| **Best for** | High-volume conversational, RAG, summarization | Complex analysis, coding, multi-step agents |

*Note: Gemini 3.5 Flash pricing and latency are estimates based on the Flash model line trajectory. Verify against current Google AI pricing.*

---

## Where Flash Fits in Amara's Stack

### Good fit (base chat)
- **General Q&A and conversation** — Flash models excel at fast, fluent responses to straightforward queries
- **RAG over documents** — Summarizing retrieved chunks, answering factual questions from context
- **Drafting and rewriting** — First-pass content generation where speed matters
- **1M context window** — Advantage for long-document chat (meeting transcripts, reports) without chunking
- **Multimodal inputs** — If Amara handles image/audio/video, Flash natively supports these

### Poor fit (keep Opus)
- **Tool/function calling reliability** — Flash-class models historically have higher tool-call error rates; if Amara invokes APIs, schedules meetings, or queries databases, Opus is safer
- **Complex multi-step reasoning** — Planning, code generation, analysis chains
- **Sensitive outputs** — Legal, financial, medical content where hallucination cost is high
- **Nuanced instruction following** — Long system prompts with layered constraints

### Dual-routing architecture
The ideal setup for Amara is a **tiered router**:

```
User message → Router
  ├── Simple/conversational → Gemini 3.5 Flash (fast, cheap)
  ├── Complex/tool-heavy    → Claude Opus 4.7 (accurate, reliable)
  └── Fallback              → Claude Sonnet 4.6 (balanced)
```

This is the most common production pattern. The router can be rule-based (message length, presence of tool-use keywords, user tier) or model-based (a small classifier).

---

## Evaluation Criteria

Before adopting Flash for base chat, run evals on these dimensions with **real Amara traffic**:

### 1. Response Quality
| Metric | How to measure | Target |
|--------|---------------|--------|
| Helpfulness | Side-by-side blind rating (human or LLM-as-judge) | ≥90% of Opus rating |
| Factual accuracy | Spot-check against known-answer set | <5% hallucination rate |
| Instruction following | Score adherence to Amara's system prompt | ≥95% compliance |
| Tone/persona consistency | Does it maintain Amara's voice? | Subjective pass/fail |

### 2. Latency
| Metric | How to measure | Target |
|--------|---------------|--------|
| TTFT (time to first token) | p50, p95 from API logs | p50 < 500ms, p95 < 1s |
| Tokens/sec throughput | Measure streaming output rate | >100 tok/s |
| End-to-end response time | Total wall clock per request | p50 < 2s for typical query |

### 3. Cost
| Metric | How to measure | Target |
|--------|---------------|--------|
| $/request (average) | Input + output tokens × price | <$0.005/request |
| Monthly projected spend | Extrapolate from traffic volume | >50% savings vs current |
| Cost per quality-adjusted response | $/request ÷ quality score | Lower than Opus |

### 4. Reliability
| Metric | How to measure | Target |
|--------|---------------|--------|
| API error rate | 4xx/5xx from Google API | <0.1% |
| Tool-call accuracy | % correct function calls (if applicable) | ≥95% |
| Rate limit headroom | Requests/min vs quota | 3× current peak |
| Regional availability | Check Google Cloud regions vs user base | Cover all Amara regions |

---

## Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|------------|
| Quality regression on edge cases | Medium | A/B test with automatic fallback to Opus on low-confidence responses |
| Vendor lock-in to two providers | Low | Use a provider-agnostic abstraction (LiteLLM, OpenRouter, or custom) |
| Google API stability / deprecation | Medium | Pin model version; monitor deprecation notices |
| Data residency / privacy | Varies | Review Google's data processing terms vs Amara's privacy commitments |
| System prompt leakage | Medium | Test prompt extraction attacks against Flash specifically |

---

## Benchmark Context

Flash-class models typically score in the **85–92nd percentile** on standard benchmarks (MMLU, HumanEval, GPQA) compared to frontier models at 95th+. For base chat workloads, this gap rarely matters — the quality difference shows up on:
- Multi-hop reasoning (>3 steps)
- Ambiguous or underspecified instructions
- Long-form structured output (reports, analysis)
- Code generation beyond simple snippets

For conversational Q&A, the perceived quality difference is often negligible while latency improvement is immediately noticeable to users.

---

## Suggested Next Steps

1. **Verify pricing** — Check [Google AI pricing](https://ai.google.dev/pricing) for Gemini 3.5 Flash actual rates
2. **Build eval set** — Sample 200–500 real Amara base-chat conversations as a test set
3. **Shadow test** — Route a traffic slice through Flash, log responses alongside Opus for comparison
4. **Score** — Use the eval criteria above (human rating or LLM-as-judge with a held-out model)
5. **Decide** — If Flash meets quality bar at >50% cost savings and >2× latency improvement, promote to default base chat tier
6. **Implement router** — Add complexity classification to route hard queries to Opus automatically

---

## Bottom Line

**Yes, Gemini 3.5 Flash is worth evaluating for Amara's base chat.** The Flash model line has consistently delivered the best latency-to-quality ratio in the market, and a 1M context window is a genuine differentiator for document-heavy conversations. The key question isn't benchmarks — it's whether Flash maintains Amara's persona and instruction-following standards on *your* traffic. A two-week shadow test will answer that definitively.
