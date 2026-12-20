---
title: agents get sick too.
summary: how i think about agent health. an agent as a body, the ways it gets ill, where the metaphor breaks, and why an agent can't tell you when it's sick.
date: 2026-12-20
tags: agents, evals, reliability
cover: anatomy
---

i like to picture an ai agent as a living thing. when i first tried to say what a healthy one looks like, i reached for three words: cunning, fast, efficient.

the picture is useful because it lets me borrow a framework people have refined for centuries: anatomy, health, illness, care. but the places where the metaphor breaks have taught me more than the places where it fits, so this note covers both.

## first, the body

before you can talk about health, you need anatomy. this is how i break an agent down.

::figure anatomy

1. **the model** is the brain: the raw ability to reason and use language.
2. **the instructions** are its upbringing and character. the system prompt shapes how it behaves and what it values.
3. **the tools** are its hands: search, file writes, api calls. they let it act on the world.
4. **memory and context** are what it holds in mind right now, and what it remembers from before.
5. **the environment** is the world it lives in: users, data, systems and other agents.

an agent is healthy when these parts work well together, in its environment, for its purpose. the last part matters. an athlete and a librarian need different kinds of fitness, and so do a coding agent and a support agent. health is always relative to what the agent is for.

## four kinds of health

people have physical, mental and social health. agents have rough equivalents.

| kind | the question | what i'd watch |
|---|---|---|
| physical | does the body work? | latency, crashes, cost per task, tools that connect |
| cognitive | does it think clearly? | keeps its goal over many steps, remembers what it was told, stays on task |
| behavioral | does it act as it should? | follows instructions, stays honest, respects boundaries, avoids harmful actions |
| social | does it work well with others? | reads what users really mean, hands off cleanly, knows when to ask a person |

physical health is the vitals, and it's the easiest to measure. but an agent can be physically fine, fast and error-free, while it's cognitively lost, the way a person can have perfect blood pressure and still be disoriented. that gap is why a green dashboard alone doesn't tell me an agent is well.

## how agents get sick

the medical picture maps surprisingly well onto the ways agents fail.

some illnesses are **congenital**: the agent is born with them, from a vague prompt, a weak model choice or a badly designed tool. some are **injuries**: a tool breaks, an api changes, a data source goes down. some are **infections**: harmful input comes in from outside, like an instruction hidden in a web page or an email the agent reads. prompt injection hijacks an agent the way a virus hijacks a cell.

then there are illnesses that look a lot like mental-health conditions:

- **hallucination** is confabulation: the brain filling a gap with a confident invention.
- **looping** is compulsion: the same action, again and again.
- **context overload** is overwhelm: give an agent too much to hold and it starts forgetting its original instructions.
- **goal drift** is distraction: a slow wander away from the task.

and like people, agents get **acute** and **chronic** illness. acute is one run that fails loudly. chronic is a slow decline: accuracy slipping from 95% to 80% over months, where no single failure looks alarming enough for anyone to notice.

:::aside from my builds
my [triage agent](https://github.com/JhanModi/issue-triage-agent) looped. running a 4B model on a laptop, 13% of issues hit the call limit with no answer. the cure wasn't a cleverer prompt: on the 8th call, code takes the tools away and makes it answer in a fixed schema. give-ups went from 13% to 0.

in [cartly](https://github.com/JhanModi/cartly-ai-support), the infection to guard against is an email that asks the ai about someone else's order. the customer is fixed in code from the sender's address, so no prompt can reach another person's records.
:::

## where the metaphor breaks

three differences between agents and living things are worth holding on to.

**agents don't feel pain.** a sick person knows something is wrong and goes to a doctor. a sick agent usually has no idea. it hallucinates with total confidence and reports success while failing. so agent health can almost never rely on self-report; it has to be observed from outside. it's also why i check an llm judge against hand labels before i trust it. a model grading a model is still self-report, one step removed.

**agents don't age on their own.** a model doesn't wear out, but the world around it moves: sites change their layout, apis update, what users need shifts, a new model version gets swapped in. so an agent "ageing" is really a growing mismatch between the agent and its environment. a perfectly healthy agent can get sick without anything inside it changing, which is why i think an eval should outlive the launch. rerun it, and a slow decline shows up as a number instead of a surprise.

**agents can be copied, reset and edited.** you can't give a person a fresh brain, but you can roll an agent back to yesterday's version. that changes what treatment means. sometimes the cure isn't healing. it's replacement.

:::aside from my builds
in [filings rag](https://github.com/JhanModi/financial-rag), a local llm judge was tightened until it passed no wrong answer out of 63, and it still passes one wrong answer out of 122 hand labels. so the judge is a check, and the headline number is the hand grade.
:::

## cunning, fast, efficient, and one more thing

my first picture of a healthy agent was cunning, fast and efficient. that's part of it, but i'd add judgment about itself. the healthiest agents aren't the fastest or the cleverest. they know the limits of what they know. they stop when they're stuck instead of looping. they ask when an instruction is unclear. they don't take a risky action just because they can.

speed and cleverness without self-awareness is a brilliant person with no sense of their own blind spots: impressive, until it goes badly wrong. it's why cartly's agent can only suggest a refund that a person then approves, and why [bolo challan](https://github.com/JhanModi/bolo-challan) asks "grams or kilos?" instead of guessing.

## a working definition

> a healthy agent reliably achieves its purpose, behaves as intended, adapts sensibly to its environment, and recognizes when something is wrong, even if it can't feel it.

the last clause is the hard one. an agent can't feel that it's ill, so something outside it has to notice for it. that's the job i'd give an agent hospital: checkups before release, monitoring in the field, and a treatment plan that runs from a prompt fix to a rollback.
