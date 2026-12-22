---
title: close isn't proof.
summary: an embedding score can tell you two texts are related, not that one proves the other. how an llm that reads the evidence, checked by a few lines of plain code, makes a matcher actually decide.
date: 2026-12-22
tags: rag, llm, evals
cover: questions
---

a lot of ai features are matchers underneath. does this resume show the skill? does this document support the claim? does this help article answer the ticket?

the usual first version: embed both texts, compare them, and call it a match above some score. it's cheap and it runs locally. it's also wrong in a way you can't tune away.

## related isn't proven

similarity tells you two texts are about the same thing. whether one proves the other is a different question.

| on the resume | asked for | what's true |
| --- | --- | --- |
| built web apps with flask | python | proves it. flask is a python framework. |
| built web apps with flask | django | related, but doesn't prove it |
| built the front end in javascript | java | similar name, different language |

the same line proves one skill and not the other. a single score can't tell those apart.

## try it

the resume and the scores are made up. start with the similarity score and drag the line, then try the other two.

::figure matcher

## why a threshold won't fix it

when the right answers and the wrong ones have overlapping scores, every cut-off gets some wrong. tuning the threshold, or swapping in a better embedding model, moves the line. it doesn't untangle the scores.

## let the model read

keep the embeddings, but only for finding. pull the few closest lines, hand them to an llm with the skill, and ask for a yes or no with a reason. now flask counts as python, because the model knows what flask is, and every decision comes with a reason you can read.

but a model that can reason can also reason its way into things. ask it about django and it may decide flask is close enough.

## then check it with plain code

so make it show its work. every yes has to come with an exact quote from the evidence, and ordinary code checks that the quote is really there. no quote, no match.

```
# the model answers
{"covered": true, "quote": "built web apps with flask"}

# plain code checks
ok = answer["covered"] and answer["quote"] in evidence
```

this catches made-up evidence, not bad logic. a real quote can still be stretched into a wrong reason, so keep measuring against examples you've labelled yourself.

## the short version

- embeddings find. they shouldn't decide.
- an llm reads the evidence and decides, with a reason.
- plain code checks whatever can be checked.
- try the cheap fix first, and add the model when the numbers say it's worth it.
