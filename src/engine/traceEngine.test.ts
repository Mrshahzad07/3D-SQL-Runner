import { describe, expect, it } from 'vitest';
import { PROBLEMS } from '../problems';
import { BHARAT_STORE_TABLES, BHARAT_STORE_TABLES_MAP } from '../data/bharatStore';
import { parseSql } from './sqlParser';
import { executeSelectQuery, traceProblem } from './traceEngine';
import type { ProblemDefinition } from '../types/problem';

describe('bharat_store dataset', () => {
  it('contains all 7 tables with exact expected row and column counts', () => {
    expect(BHARAT_STORE_TABLES.map((t) => [t.name, t.data.rows.length])).toEqual([
      ['departments', 5],
      ['employees', 14],
      ['customers', 10],
      ['products', 10],
      ['orders', 14],
      ['order_items', 20],
      ['raw_customer_leads', 8],
    ]);

    const res = executeSelectQuery(
      parseSql(`
        SELECT d.dept_name, COUNT(*) AS headcount
        FROM employees e
        INNER JOIN departments d ON e.dept_id = d.dept_id
        GROUP BY d.dept_name
        ORDER BY headcount DESC, d.dept_name ASC;
      `),
      BHARAT_STORE_TABLES_MAP
    );
    expect(res).toEqual({
      columns: ['dept_name', 'headcount'],
      rows: [
        ['Engineering', 5],
        ['Sales', 4],
        ['HR', 2],
        ['Marketing', 2],
      ],
    });
  });
});

describe('SQL Trace Engine', () => {
  if (PROBLEMS.length > 0) {
    it.each(PROBLEMS)('computes expected result for Problem $id: $title', (problem) => {
      const trace = traceProblem(problem);
      expect(trace.mismatchReason).toBeUndefined();
      expect(trace.matchesExpected).toBe(true);
      expect(trace.finalResult).toEqual(problem.expected);
      expect(trace.frames.length).toBeGreaterThan(1);
    });
  }

  it('supports IN subquery, GROUP BY, HAVING, and ORDER BY', () => {
    const ast = parseSql(`
      SELECT dept, SUM(salary) AS total_sal
      FROM Staff
      WHERE dept_id IN (SELECT id FROM Department WHERE dept_name <> 'Marketing')
      GROUP BY dept
      HAVING MIN(salary) >= 99000
      ORDER BY total_sal DESC;
    `);
    const result = executeSelectQuery(ast, {
      Staff: {
        columns: ['dept', 'dept_id', 'salary'],
        rows: [
          ['Platform', 10, 130000],
          ['Platform', 10, 110000],
          ['Marketing', 20, 95000],
          ['Data', 30, 115000],
          ['Data', 30, 99000],
        ],
      },
      Department: {
        columns: ['id', 'dept_name'],
        rows: [
          [10, 'Platform'],
          [20, 'Marketing'],
          [30, 'Data'],
        ],
      },
    });
    expect(result).toEqual({
      columns: ['dept', 'total_sal'],
      rows: [
        ['Platform', 240000],
        ['Data', 214000],
      ],
    });
  });

  it('preserves stable row IDs across WHERE, ORDER BY, and LIMIT', () => {
    const fixture: ProblemDefinition = {
      id: 999,
      title: 'Engine Fixture',
      difficulty: 'Easy',
      statement: 'Engine verification fixture',
      tables: {
        T: {
          columns: ['id', 'v'],
          rows: [
            [1, 10],
            [2, 30],
            [3, 20],
          ],
        },
      },
      queryLines: ['SELECT id, v', 'FROM T', 'WHERE v > 10', 'ORDER BY v DESC', 'LIMIT 2;'],
      expected: {
        columns: ['id', 'v'],
        rows: [
          [2, 30],
          [3, 20],
        ],
      },
      steps: [
        {
          line: 1,
          clause: 'FROM',
          action: 'loadTable',
          args: { table: 'T' },
          operator: 'Seq scan',
          memory: 'disk',
          explain: 'Load',
        },
        {
          line: 2,
          clause: 'WHERE',
          action: 'filterRows',
          args: {},
          operator: 'Filter',
          memory: 'buf',
          explain: 'Filter',
        },
        {
          line: 0,
          clause: 'SELECT',
          action: 'project',
          args: {},
          operator: 'Project',
          memory: 'buf',
          explain: 'Project',
        },
        {
          line: 3,
          clause: 'ORDER BY',
          action: 'sort',
          args: {},
          operator: 'Sort',
          memory: 'sort',
          explain: 'Sort',
        },
        {
          line: 4,
          clause: 'LIMIT',
          action: 'limitOffset',
          args: {},
          operator: 'Limit',
          memory: 'tmp',
          explain: 'Limit',
        },
        {
          line: -1,
          clause: null,
          action: 'returnResult',
          args: {},
          operator: 'Return',
          memory: 'tmp',
          explain: 'Return',
        },
      ],
    };

    const trace = traceProblem(fixture);
    expect(trace.matchesExpected).toBe(true);
    const loadIds = new Set(trace.frames[0].rows.map((r) => r.id));
    for (const r of trace.frames[3].rows) {
      expect(loadIds.has(r.id)).toBe(true);
    }
  });
});
