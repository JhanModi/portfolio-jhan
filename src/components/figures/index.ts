// Drawings a note can use with "::figure name" in its text, or "cover: name" in its header.
// Interactive figures (like matcher) can't be covers, because a cover sits inside a link.
import type { ComponentType } from "react";
import { AgentAnatomy } from "./AgentAnatomy";
import { FourQuestions } from "./FourQuestions";
import { MatcherFigure } from "./MatcherFigure";

export const FIGURES: Record<string, ComponentType<{ markers?: boolean }>> = {
  anatomy: AgentAnatomy,
  questions: FourQuestions,
  matcher: MatcherFigure,
};
