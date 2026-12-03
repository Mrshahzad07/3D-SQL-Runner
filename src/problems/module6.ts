import { BHARAT_STORE_TABLES_MAP } from '../data/bharatStore';
import type { SqlModule } from '../types/problem';

export const MODULE_6: SqlModule = {
  id: 'module-6',
  title: 'Module 6: Subqueries & CTEs',
  description:
    'Nested queries, correlated-query intuition and common table expressions. Subqueries and CTEs let you break complex business questions into clean, readable building blocks. Interviewers expect you to know scalar subqueries, EXISTS vs IN, correlated comparisons, and WITH CTEs.',
  subtopics: [
    {
      id: 'sub-6-1',
      title: '6.1 Nested Subqueries (Scalar, IN, & Derived Tables)',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Using single-value subqueries in WHERE, list subqueries with IN/NOT IN, and inline derived tables.',
      problems: [
        {
          id: 91,
          title: 'Write a query using a scalar subquery',
          difficulty: 'Medium',
          statement:
            "Write a query using a scalar subquery to find all employees who earn strictly more than the company's average monthly salary.",
          answerSummary:
            'The inner query runs once, returns a single scalar number (the company average), and the outer query filters against it.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT emp_id, emp_name, role, salary_inr',
            'FROM employees',
            'WHERE salary_inr > (SELECT AVG(salary_inr) FROM employees)',
            'ORDER BY salary_inr DESC;',
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'role', 'salary_inr'],
            rows: [
              [101, 'Aarav Sharma', 'Engineering Head', 180000],
              [105, 'Ananya Iyer', 'Sales Manager', 135000],
              [102, 'Priya Nair', 'Senior Developer', 120000],
              [103, 'John Miller', 'Senior Developer', 120000],
              [109, 'Siddharth Joshi', 'Marketing Lead', 110000],
            ],
          },
        },
        {
          id: 92,
          title: 'Write a query using a subquery to',
          difficulty: 'Medium',
          statement:
            'Write a query using a subquery to find the second highest distinct salary in the employees table (without using LIMIT/OFFSET).',
          answerSummary:
            'A classic database-agnostic interview answer: find the maximum salary among all salaries strictly less than the overall maximum.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT MAX(salary_inr) AS second_highest_salary_inr',
            'FROM employees',
            'WHERE salary_inr < (SELECT MAX(salary_inr) FROM employees);',
          ],
          expected: { columns: ['second_highest_salary_inr'], rows: [[135000]] },
        },
        {
          id: 93,
          title: 'Write a query using IN with a',
          difficulty: 'Medium',
          statement:
            "Write a query using IN with a subquery to find all customers who have placed at least one 'Cancelled' order.",
          answerSummary:
            'IN with a subquery keeps the output at customer grain without needing DISTINCT on the outer table.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT customer_id, full_name, city, segment',
            'FROM customers',
            'WHERE customer_id IN (',
            '    SELECT DISTINCT customer_id',
            '    FROM orders',
            "    WHERE status = 'Cancelled'",
            ');',
          ],
          expected: {
            columns: ['customer_id', 'full_name', 'city', 'segment'],
            rows: [
              [4, 'Meera Krishnan', 'Chennai', 'Regular'],
              [6, 'Olivia Martin', 'Mumbai', 'Premium'],
            ],
          },
        },
        {
          id: 94,
          title: 'Write a query using NOT IN (safely',
          difficulty: 'Medium',
          statement:
            'Write a query using NOT IN (safely guarding against NULLs) to find products that have never been ordered.',
          answerSummary:
            'Interview trap: if a subquery inside NOT IN returns even a single NULL, NOT IN returns 0 rows! Always add WHERE col IS NOT NULL inside NOT IN.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT product_id, product_name, category, price_inr',
            'FROM products',
            'WHERE product_id NOT IN (',
            '    SELECT product_id',
            '    FROM order_items',
            '    WHERE product_id IS NOT NULL',
            ');',
          ],
          expected: {
            columns: ['product_id', 'product_name', 'category', 'price_inr'],
            rows: [[210, 'Leather Wallet', 'Accessories', 999]],
          },
        },
        {
          id: 95,
          title: 'Write a query using a derived table',
          difficulty: 'Medium',
          statement:
            "Write a query using a derived table (subquery in FROM) to find the average total order value in INR across 'Delivered' orders.",
          answerSummary:
            'SQL does not allow AVG(SUM(...)) directly, so you compute SUM per order in a derived table and take AVG in the outer query.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT ROUND(AVG(order_gross_inr), 2) AS avg_delivered_order_inr',
            'FROM (',
            '    SELECT',
            '        o.order_id,',
            '        SUM(oi.quantity * oi.unit_price_inr) AS order_gross_inr',
            '    FROM orders AS o',
            '    INNER JOIN order_items AS oi ON o.order_id = oi.order_id',
            "    WHERE o.status = 'Delivered'",
            '    GROUP BY o.order_id',
            ') AS order_totals;',
          ],
          expected: { columns: ['avg_delivered_order_inr'], rows: [[6025.18]] },
        },
      ],
    },
    {
      id: 'sub-6-2',
      title: '6.2 Correlated Subqueries & EXISTS',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        "Row-by-row inner comparisons against each outer row's group, and fast membership checks with EXISTS/NOT EXISTS.",
      problems: [
        {
          id: 96,
          title: 'Write a correlated subquery to find all',
          difficulty: 'Hard',
          statement:
            'Write a correlated subquery to find all employees who earn strictly MORE than the average salary of their own department.',
          answerSummary:
            'In a correlated subquery, the inner query references e1.dept_id from the outer row, computing a department-specific average for each employee.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT e1.emp_id, e1.emp_name, e1.dept_id, e1.salary_inr',
            'FROM employees AS e1',
            'WHERE e1.dept_id IS NOT NULL',
            '  AND e1.salary_inr > (',
            '      SELECT AVG(e2.salary_inr)',
            '      FROM employees AS e2',
            '      WHERE e2.dept_id = e1.dept_id',
            '  )',
            'ORDER BY e1.dept_id, e1.salary_inr DESC;',
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'dept_id', 'salary_inr'],
            rows: [
              [101, 'Aarav Sharma', 10, 180000],
              [105, 'Ananya Iyer', 20, 135000],
              [109, 'Siddharth Joshi', 30, 110000],
              [111, 'Kavya Reddy', 40, 90000],
            ],
          },
        },
        {
          id: 97,
          title: 'Write a correlated subquery to find the',
          difficulty: 'Hard',
          statement:
            'Write a correlated subquery to find the highest-paid employee(s) in each department.',
          answerSummary:
            'Matching e1.salary_inr = MAX(...) per department cleanly returns all top earners (including ties, if any).',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT e1.dept_id, e1.emp_name, e1.role, e1.salary_inr',
            'FROM employees AS e1',
            'WHERE e1.dept_id IS NOT NULL',
            '  AND e1.salary_inr = (',
            '      SELECT MAX(e2.salary_inr)',
            '      FROM employees AS e2',
            '      WHERE e2.dept_id = e1.dept_id',
            '  )',
            'ORDER BY e1.dept_id;',
          ],
          expected: {
            columns: ['dept_id', 'emp_name', 'role', 'salary_inr'],
            rows: [
              [10, 'Aarav Sharma', 'Engineering Head', 180000],
              [20, 'Ananya Iyer', 'Sales Manager', 135000],
              [30, 'Siddharth Joshi', 'Marketing Lead', 110000],
              [40, 'Kavya Reddy', 'HR Manager', 90000],
            ],
          },
        },
        {
          id: 98,
          title: 'Write a query using EXISTS to list',
          difficulty: 'Hard',
          statement:
            "Write a query using EXISTS to list all customers who have placed at least one 'Delivered' order.",
          answerSummary:
            'EXISTS short-circuits and returns TRUE as soon as it finds the first matching order, making it fast and immune to duplicate rows.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT c.customer_id, c.full_name, c.city, c.segment',
            'FROM customers AS c',
            'WHERE EXISTS (',
            '    SELECT 1',
            '    FROM orders AS o',
            '    WHERE o.customer_id = c.customer_id',
            "      AND o.status = 'Delivered'",
            ')',
            'ORDER BY c.customer_id;',
          ],
          expected: {
            columns: ['customer_id', 'full_name', 'city', 'segment'],
            rows: [
              [1, 'Rajesh Gupta', 'Mumbai', 'Premium'],
              [2, 'Sneha Deshmukh', 'Pune', 'Regular'],
              [3, 'David Brown', 'Bengaluru', 'Corporate'],
              [5, 'Karan Malhotra', 'Delhi', 'Premium'],
              [6, 'Olivia Martin', 'Mumbai', 'Premium'],
              [8, 'Divya Menon', 'Bengaluru', 'Corporate'],
            ],
          },
        },
        {
          id: 99,
          title: 'Write a query using NOT EXISTS to',
          difficulty: 'Hard',
          statement:
            'Write a query using NOT EXISTS to find departments that currently have zero employees.',
          answerSummary:
            'Unlike NOT IN, NOT EXISTS is completely safe even when the inner table contains NULL dept_id values!',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT d.dept_id, d.dept_name, d.location',
            'FROM departments AS d',
            'WHERE NOT EXISTS (',
            '    SELECT 1',
            '    FROM employees AS e',
            '    WHERE e.dept_id = d.dept_id',
            ');',
          ],
          expected: {
            columns: ['dept_id', 'dept_name', 'location'],
            rows: [[50, 'Operations', 'Hyderabad']],
          },
        },
        {
          id: 100,
          title: 'Write a correlated subquery in SELECT to',
          difficulty: 'Hard',
          statement:
            "Write a correlated subquery in SELECT to display every customer's name alongside their count of 'Delivered' orders.",
          answerSummary:
            'A scalar correlated subquery in SELECT acts like a lookup count per row, automatically returning 0 when no match exists.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    c.customer_id,',
            '    c.full_name,',
            '    (',
            '        SELECT COUNT(*)',
            '        FROM orders AS o',
            '        WHERE o.customer_id = c.customer_id',
            "          AND o.status = 'Delivered'",
            '    ) AS delivered_order_count',
            'FROM customers AS c',
            'ORDER BY delivered_order_count DESC, c.customer_id;',
          ],
          expected: {
            columns: ['customer_id', 'full_name', 'delivered_order_count'],
            rows: [
              [1, 'Rajesh Gupta', 3],
              [2, 'Sneha Deshmukh', 2],
              [3, 'David Brown', 2],
              [5, 'Karan Malhotra', 2],
              [6, 'Olivia Martin', 1],
              [8, 'Divya Menon', 1],
              [4, 'Meera Krishnan', 0],
              [7, 'Amitabh Roy', 0],
              [9, 'Harsh Vardhan', 0],
              [10, 'Daniel Lee', 0],
            ],
          },
        },
      ],
    },
    {
      id: 'sub-6-3',
      title: '6.3 Common Table Expressions (CTEs / WITH)',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes: 'Writing clean, modular multi-step queries with single and chained CTEs.',
      problems: [
        {
          id: 101,
          title: 'Write a query using a CTE (WITH)',
          difficulty: 'Hard',
          statement:
            "Write a query using a CTE (WITH) to calculate each department's average salary in INR, and then list departments whose average salary exceeds 90,000 INR.",
          answerSummary:
            'CTEs give temporary result sets a meaningful name, making complex logic read top-to-bottom like a story.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'WITH dept_avg AS (',
            '    SELECT',
            '        d.dept_id,',
            '        d.dept_name,',
            '        ROUND(AVG(e.salary_inr), 2) AS avg_salary_inr',
            '    FROM departments AS d',
            '    INNER JOIN employees AS e ON d.dept_id = e.dept_id',
            '    GROUP BY d.dept_id, d.dept_name',
            ')',
            'SELECT dept_id, dept_name, avg_salary_inr',
            'FROM dept_avg',
            'WHERE avg_salary_inr > 90000',
            'ORDER BY avg_salary_inr DESC;',
          ],
          expected: {
            columns: ['dept_id', 'dept_name', 'avg_salary_inr'],
            rows: [
              [10, 'Engineering', 120000],
              [30, 'Marketing', 95000],
            ],
          },
        },
        {
          id: 102,
          title: 'Write a query using a CTE to',
          difficulty: 'Hard',
          statement:
            "Write a query using a CTE to compute each customer's total 'Delivered' spend in INR, and list customers who spent more than 5,000 INR.",
          answerSummary:
            'High-value customer segmentation becomes super clear when spend calculation is isolated inside a CTE.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'WITH customer_spend AS (',
            '    SELECT',
            '        c.customer_id,',
            '        c.full_name,',
            '        SUM(oi.quantity * oi.unit_price_inr) AS total_spend_inr',
            '    FROM customers AS c',
            '    INNER JOIN orders AS o ON c.customer_id = o.customer_id',
            '    INNER JOIN order_items AS oi ON o.order_id = oi.order_id',
            "    WHERE o.status = 'Delivered'",
            '    GROUP BY c.customer_id, c.full_name',
            ')',
            'SELECT customer_id, full_name, total_spend_inr',
            'FROM customer_spend',
            'WHERE total_spend_inr > 5000',
            'ORDER BY total_spend_inr DESC;',
          ],
          expected: {
            columns: ['customer_id', 'full_name', 'total_spend_inr'],
            rows: [
              [3, 'David Brown', 18595],
              [8, 'Divya Menon', 15998],
              [5, 'Karan Malhotra', 10797],
              [1, 'Rajesh Gupta', 9494],
              [2, 'Sneha Deshmukh', 6895],
            ],
          },
        },
        {
          id: 103,
          title: 'Write a query with two chained CTEs:',
          difficulty: 'Hard',
          statement:
            "Write a query with two chained CTEs: first compute monthly 'Delivered' revenue in INR, then find months where revenue was above the average monthly revenue.",
          answerSummary:
            'Chaining CTEs (cte1 AS (...), cte2 AS (...)) avoids deeply nested subqueries and lets you reuse monthly_rev cleanly.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'WITH monthly_rev AS (',
            '    SELECT',
            '        SUBSTR(o.order_date, 1, 7) AS order_month,',
            '        SUM(oi.quantity * oi.unit_price_inr) AS revenue_inr',
            '    FROM orders AS o',
            '    INNER JOIN order_items AS oi ON o.order_id = oi.order_id',
            "    WHERE o.status = 'Delivered'",
            '    GROUP BY SUBSTR(o.order_date, 1, 7)',
            '),',
            'overall_avg AS (',
            '    SELECT ROUND(AVG(revenue_inr), 2) AS avg_monthly_rev_inr',
            '    FROM monthly_rev',
            ')',
            'SELECT m.order_month, m.revenue_inr, a.avg_monthly_rev_inr',
            'FROM monthly_rev AS m',
            'CROSS JOIN overall_avg AS a',
            'WHERE m.revenue_inr > a.avg_monthly_rev_inr',
            'ORDER BY m.order_month;',
          ],
          expected: {
            columns: ['order_month', 'revenue_inr', 'avg_monthly_rev_inr'],
            rows: [
              ['2025-01', 19692, 16569.25],
              ['2025-03', 24295, 16569.25],
            ],
          },
        },
        {
          id: 104,
          title: 'Write a CTE query to compare each',
          difficulty: 'Hard',
          statement:
            "Write a CTE query to compare each employee's salary in INR against their department's average salary and show the difference (diff_from_dept_avg_inr).",
          answerSummary:
            'Before window functions existed, CTE + JOIN was the primary way to show row-level values next to group averages.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'WITH dept_stats AS (',
            '    SELECT dept_id, ROUND(AVG(salary_inr), 2) AS dept_avg_inr',
            '    FROM employees',
            '    WHERE dept_id IS NOT NULL',
            '    GROUP BY dept_id',
            ')',
            'SELECT',
            '    e.emp_name,',
            '    e.dept_id,',
            '    e.salary_inr,',
            '    ds.dept_avg_inr,',
            '    ROUND(e.salary_inr - ds.dept_avg_inr, 2) AS diff_from_dept_avg_inr',
            'FROM employees AS e',
            'INNER JOIN dept_stats AS ds ON e.dept_id = ds.dept_id',
            'ORDER BY e.dept_id, diff_from_dept_avg_inr DESC;',
          ],
          expected: {
            columns: [
              'emp_name',
              'dept_id',
              'salary_inr',
              'dept_avg_inr',
              'diff_from_dept_avg_inr',
            ],
            rows: [
              ['Aarav Sharma', 10, 180000, 120000, 60000],
              ['Priya Nair', 10, 120000, 120000, 0],
              ['John Miller', 10, 120000, 120000, 0],
              ['Rohan Verma', 10, 95000, 120000, -25000],
              ['Lucas Silva', 10, 85000, 120000, -35000],
              ['Ananya Iyer', 20, 135000, 87500, 47500],
              ['Vikram Patel', 20, 75000, 87500, -12500],
              ['Emma Watson', 20, 75000, 87500, -12500],
              ['Neha Kulkarni', 20, 65000, 87500, -22500],
              ['Siddharth Joshi', 30, 110000, 95000, 15000],
              ['Sophia Kim', 30, 80000, 95000, -15000],
              ['Kavya Reddy', 40, 90000, 75000, 15000],
              ['Arjun Mehta', 40, 60000, 75000, -15000],
            ],
          },
        },
        {
          id: 105,
          title: 'Write a CTE query to find the',
          difficulty: 'Hard',
          statement:
            'Write a CTE query to find the top-selling product in terms of total revenue in INR, along with its share (%) of total delivered product revenue.',
          answerSummary:
            'Reusing the CTE inside (SELECT SUM(...) FROM product_rev) calculates revenue share cleanly without scanning raw tables twice in code.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'WITH product_rev AS (',
            '    SELECT',
            '        p.product_name,',
            '        SUM(oi.quantity * oi.unit_price_inr) AS revenue_inr',
            '    FROM orders AS o',
            '    INNER JOIN order_items AS oi ON o.order_id = oi.order_id',
            '    INNER JOIN products AS p ON oi.product_id = p.product_id',
            "    WHERE o.status = 'Delivered'",
            '    GROUP BY p.product_name',
            ')',
            'SELECT',
            '    product_name,',
            '    revenue_inr,',
            '    ROUND(100.0 * revenue_inr / (SELECT SUM(revenue_inr) FROM product_rev), 2) AS revenue_share_pct',
            'FROM product_rev',
            'ORDER BY revenue_inr DESC',
            'LIMIT 3;',
          ],
          expected: {
            columns: ['product_name', 'revenue_inr', 'revenue_share_pct'],
            rows: [
              ['Office Chair', 17998, 27.16],
              ['Noise Cancelling Headphones', 13998, 21.12],
              ['Mechanical Keyboard', 10497, 15.84],
            ],
          },
        },
      ],
    },
  ],
};
