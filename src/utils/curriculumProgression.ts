import { MODULES, PROBLEMS } from '../problems';
import type { ProblemDefinition, SqlModule, SqlSubtopic } from '../types/problem';

export interface ProgressionContext {
  module: SqlModule;
  modIndex: number;
  subtopic: SqlSubtopic;
  subIndex: number;
  problem: ProblemDefinition;
  probIndexInSub: number;
  subTotal: number;
  modTotal: number;
  probIndexInMod: number;
  prevProblem: ProblemDefinition | null;
  nextProblemInSameSub: ProblemDefinition | null;
  nextSubtopic: SqlSubtopic | null;
  nextModule: SqlModule | null;
  isLastInSubtopic: boolean;
  isLastInModule: boolean;
}

export function getProgressionContext(problemId: number | null): ProgressionContext | null {
  if (problemId === null) return null;

  for (let mIdx = 0; mIdx < MODULES.length; mIdx++) {
    const mod = MODULES[mIdx];
    let modCursor = 0;
    const modTotal = mod.subtopics.reduce((acc, s) => acc + s.problems.length, 0);

    for (let sIdx = 0; sIdx < mod.subtopics.length; sIdx++) {
      const sub = mod.subtopics[sIdx];
      const pIdx = sub.problems.findIndex((p) => p.id === problemId);
      if (pIdx !== -1) {
        const globalIdx = PROBLEMS.findIndex((p) => p.id === problemId);
        const prevProblem = globalIdx > 0 ? PROBLEMS[globalIdx - 1] : null;
        const nextProblemInSameSub = pIdx + 1 < sub.problems.length ? sub.problems[pIdx + 1] : null;
        const nextSubtopic = sIdx + 1 < mod.subtopics.length ? mod.subtopics[sIdx + 1] : null;
        const nextModule = mIdx + 1 < MODULES.length ? MODULES[mIdx + 1] : null;

        return {
          module: mod,
          modIndex: mIdx,
          subtopic: sub,
          subIndex: sIdx,
          problem: sub.problems[pIdx],
          probIndexInSub: pIdx,
          subTotal: sub.problems.length,
          modTotal,
          probIndexInMod: modCursor + pIdx,
          prevProblem,
          nextProblemInSameSub,
          nextSubtopic,
          nextModule,
          isLastInSubtopic: pIdx === sub.problems.length - 1,
          isLastInModule: sIdx === mod.subtopics.length - 1 && pIdx === sub.problems.length - 1,
        };
      }
      modCursor += sub.problems.length;
    }
  }

  return null;
}
