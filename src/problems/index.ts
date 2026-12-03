import type { ProblemDefinition, SqlModule } from '../types/problem';
import { MODULE_1 } from './module1';
import { MODULE_2 } from './module2';
import { MODULE_3 } from './module3';
import { MODULE_4 } from './module4';
import { MODULE_5 } from './module5';
import { MODULE_6 } from './module6';
import { MODULE_7 } from './module7';
import { MODULE_8 } from './module8';

/**
 * Complete 8-module, 28-subtopic, 140-query SQL Interview Master Guide curriculum
 * running against the bharat_store practice database.
 */
export const MODULES: SqlModule[] = [
  MODULE_1,
  MODULE_2,
  MODULE_3,
  MODULE_4,
  MODULE_5,
  MODULE_6,
  MODULE_7,
  MODULE_8,
];

export const PROBLEMS: ProblemDefinition[] = MODULES.flatMap((mod) =>
  mod.subtopics.flatMap((sub) =>
    sub.problems.map((prob) => ({
      ...prob,
      moduleId: prob.moduleId ?? mod.id,
      subtopicId: prob.subtopicId ?? sub.id,
    }))
  )
);

export function getProblemById(id: number): ProblemDefinition | undefined {
  return PROBLEMS.find((p) => p.id === id) ?? PROBLEMS[0];
}
