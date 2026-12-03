import { BHARAT_STORE_TABLES_MAP } from '../data/bharatStore';
import type { SqlModule } from '../types/problem';

export const MODULE_3: SqlModule = {
  id: 'module-3',
  title: 'Module 3: Sorting, Limiting & Aggregation',
  description:
    'ORDER BY, LIMIT, COUNT, SUM, AVG, MIN, MAX and GROUP BY. Sorting, Top-N queries, and summary metrics form the backbone of business reporting interviews. Pay special attention to how COUNT(*) differs from COUNT(column) and how GROUP BY works.',
  subtopics: [
    {
      id: 'sub-3-1',
      title: '3.1 ORDER BY and LIMIT',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Sorting by single or multiple columns (ASC/DESC) and fetching Top-N or paginated rows with LIMIT/OFFSET.',
      problems: [
        {
          id: 41,
          title: 'Find top 3 highest-paid employees in the',
          difficulty: 'Easy',
          statement:
            'Write a query to find the top 3 highest-paid employees in the company along with their role and salary in INR.',
          answerSummary:
            'ORDER BY ... DESC sorts highest first, and LIMIT 3 keeps only the top three rows.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT emp_id, emp_name, role, salary_inr',
            'FROM employees',
            'ORDER BY salary_inr DESC',
            'LIMIT 3;',
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'role', 'salary_inr'],
            rows: [
              [101, 'Aarav Sharma', 'Engineering Head', 180000],
              [105, 'Ananya Iyer', 'Sales Manager', 135000],
              [102, 'Priya Nair', 'Senior Developer', 120000],
            ],
          },
        },
        {
          id: 42,
          title: 'List products sorted by category alphabetically (...',
          difficulty: 'Easy',
          statement:
            'Write a query to list all products sorted by category alphabetically (A-Z), and within each category by price_inr from highest to lowest.',
          answerSummary:
            'Multi-column sorting applies the first column first (category ASC) and breaks ties using the second column (price_inr DESC).',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT product_id, product_name, category, price_inr',
            'FROM products',
            'ORDER BY category ASC, price_inr DESC;',
          ],
          expected: {
            columns: ['product_id', 'product_name', 'category', 'price_inr'],
            rows: [
              [204, 'USB-C Hub', 'Accessories', 1899],
              [203, 'Laptop Stand', 'Accessories', 1299],
              [210, 'Leather Wallet', 'Accessories', 999],
              [206, 'Cotton Kurta', 'Apparel', 1499],
              [205, 'Noise Cancelling Headphones', 'Electronics', 6999],
              [202, 'Mechanical Keyboard', 'Electronics', 3499],
              [201, 'Wireless Mouse', 'Electronics', 799],
              [207, 'Running Shoes', 'Footwear', 2999],
              [208, 'Office Chair', 'Furniture', 8999],
              [209, 'Desk Lamp', 'Furniture', 1199],
            ],
          },
        },
        {
          id: 43,
          title: 'Find 3rd highest distinct salary in the',
          difficulty: 'Medium',
          statement:
            'Write a query to find the 3rd highest distinct salary in the employees table using ORDER BY, LIMIT, and OFFSET.',
          answerSummary:
            'Classic interview question! DISTINCT removes duplicate salaries (120,000 appears twice), then OFFSET 2 skips the top 2 distinct salaries to return the 3rd.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT DISTINCT salary_inr',
            'FROM employees',
            'ORDER BY salary_inr DESC',
            'LIMIT 1 OFFSET 2;',
          ],
          expected: { columns: ['salary_inr'], rows: [[120000]] },
        },
        {
          id: 44,
          title: 'Retrieve the 5 most recent orders placed',
          difficulty: 'Easy',
          statement: 'Write a query to retrieve the 5 most recent orders placed by customers.',
          answerSummary: 'Sorting order_date DESC puts the newest dates on top.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT order_id, customer_id, order_date, status, payment_mode',
            'FROM orders',
            'ORDER BY order_date DESC',
            'LIMIT 5;',
          ],
          expected: {
            columns: ['order_id', 'customer_id', 'order_date', 'status', 'payment_mode'],
            rows: [
              [1014, 2, '2025-04-15', 'Delivered', 'UPI'],
              [1013, 6, '2025-04-09', 'Cancelled', 'Credit Card'],
              [1012, 5, '2025-04-03', 'Delivered', 'UPI'],
              [1011, 1, '2025-03-27', 'Delivered', 'UPI'],
              [1010, 8, '2025-03-19', 'Delivered', 'Net Banking'],
            ],
          },
        },
        {
          id: 45,
          title: 'List 4 cheapest products in stock (stock_qty',
          difficulty: 'Easy',
          statement:
            'Write a query to list the 4 cheapest products in stock (stock_qty > 0), showing product name and price in INR.',
          answerSummary: 'ASC is the default sort direction, returning lowest prices first.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT product_id, product_name, price_inr, stock_qty',
            'FROM products',
            'WHERE stock_qty > 0',
            'ORDER BY price_inr ASC',
            'LIMIT 4;',
          ],
          expected: {
            columns: ['product_id', 'product_name', 'price_inr', 'stock_qty'],
            rows: [
              [201, 'Wireless Mouse', 799, 120],
              [210, 'Leather Wallet', 999, 70],
              [209, 'Desk Lamp', 1199, 40],
              [203, 'Laptop Stand', 1299, 80],
            ],
          },
        },
      ],
    },
    {
      id: 'sub-3-2',
      title: '3.2 Aggregate Functions (COUNT, SUM, AVG, MIN, MAX)',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Computing company-wide totals, averages, extremes, and understanding NULL behavior inside aggregates.',
      problems: [
        {
          id: 46,
          title: 'Write a single query to calculate total',
          difficulty: 'Easy',
          statement:
            'Write a single query to calculate total employees, minimum salary, maximum salary, average salary (rounded to 2 decimals), and total monthly payroll in INR.',
          answerSummary:
            'Combining COUNT, MIN, MAX, AVG, and SUM gives a full executive summary in one pass.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    COUNT(*) AS total_employees,',
            '    MIN(salary_inr) AS min_salary_inr,',
            '    MAX(salary_inr) AS max_salary_inr,',
            '    ROUND(AVG(salary_inr), 2) AS avg_salary_inr,',
            '    SUM(salary_inr) AS total_monthly_payroll_inr',
            'FROM employees;',
          ],
          expected: {
            columns: [
              'total_employees',
              'min_salary_inr',
              'max_salary_inr',
              'avg_salary_inr',
              'total_monthly_payroll_inr',
            ],
            rows: [[14, 55000, 180000, 96071.43, 1345000]],
          },
        },
        {
          id: 47,
          title: 'Compare COUNT(*) vs COUNT(bonus_inr) on employees to',
          difficulty: 'Easy',
          statement:
            'Write a query to compare COUNT(*) vs COUNT(bonus_inr) on employees to show how many employees actually receive a non-null bonus.',
          answerSummary:
            'Interview classic: COUNT(*) counts all rows, whereas COUNT(column) ignores NULL values!',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    COUNT(*) AS total_employees,',
            '    COUNT(bonus_inr) AS employees_with_bonus,',
            '    COUNT(*) - COUNT(bonus_inr) AS employees_without_bonus',
            'FROM employees;',
          ],
          expected: {
            columns: ['total_employees', 'employees_with_bonus', 'employees_without_bonus'],
            rows: [[14, 10, 4]],
          },
        },
        {
          id: 48,
          title: 'Calculate the total gross order value in',
          difficulty: 'Easy',
          statement:
            'Write a query to calculate the total gross order value in INR across all rows in order_items (SUM(quantity * unit_price_inr)).',
          answerSummary: 'You can pass an arithmetic expression directly inside SUM(...).',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    SUM(quantity) AS total_units_sold,',
            '    SUM(quantity * unit_price_inr) AS gross_sales_inr',
            'FROM order_items;',
          ],
          expected: { columns: ['total_units_sold', 'gross_sales_inr'], rows: [[28, 72472]] },
        },
        {
          id: 49,
          title: 'Count how many distinct customers have actually',
          difficulty: 'Easy',
          statement:
            'Write a query to count how many distinct customers have actually placed at least one order in the orders table.',
          answerSummary:
            'COUNT(DISTINCT customer_id) prevents customers with repeat orders from being counted multiple times.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    COUNT(*) AS total_orders,',
            '    COUNT(DISTINCT customer_id) AS unique_ordering_customers',
            'FROM orders;',
          ],
          expected: { columns: ['total_orders', 'unique_ordering_customers'], rows: [[14, 8]] },
        },
        {
          id: 50,
          title: 'Find earliest and latest order dates along',
          difficulty: 'Easy',
          statement:
            "Write a query to find the earliest and latest order dates along with the total discount given in INR across 'Delivered' orders.",
          answerSummary:
            'MIN and MAX work on dates as well as numbers, and SUM ignores NULL discounts automatically.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    MIN(order_date) AS first_order_date,',
            '    MAX(order_date) AS latest_order_date,',
            '    SUM(discount_inr) AS total_discount_inr',
            'FROM orders',
            "WHERE status = 'Delivered';",
          ],
          expected: {
            columns: ['first_order_date', 'latest_order_date', 'total_discount_inr'],
            rows: [['2025-01-12', '2025-04-15', 3850]],
          },
        },
      ],
    },
    {
      id: 'sub-3-3',
      title: '3.3 GROUP BY',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Grouping rows by category, city, department, payment mode, or month to produce summary tables.',
      problems: [
        {
          id: 51,
          title: 'Find number of employees and average monthly',
          difficulty: 'Medium',
          statement:
            'Write a query to find the number of employees and average monthly salary in INR for each department ID (excluding unassigned employees).',
          answerSummary: 'Every non-aggregated column in SELECT (dept_id) must appear in GROUP BY.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    dept_id,',
            '    COUNT(*) AS emp_count,',
            '    ROUND(AVG(salary_inr), 2) AS avg_salary_inr',
            'FROM employees',
            'WHERE dept_id IS NOT NULL',
            'GROUP BY dept_id',
            'ORDER BY avg_salary_inr DESC;',
          ],
          expected: {
            columns: ['dept_id', 'emp_count', 'avg_salary_inr'],
            rows: [
              [10, 5, 120000],
              [30, 2, 95000],
              [20, 4, 87500],
              [40, 2, 75000],
            ],
          },
        },
        {
          id: 52,
          title: 'Count the number of products and total',
          difficulty: 'Medium',
          statement:
            'Write a query to count the number of products and total stock units in each product category.',
          answerSummary:
            'GROUP BY collapses rows sharing the same category into one summary row per category.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    category,',
            '    COUNT(*) AS product_count,',
            '    SUM(stock_qty) AS total_stock_units,',
            '    MAX(price_inr) AS highest_price_inr',
            'FROM products',
            'GROUP BY category',
            'ORDER BY total_stock_units DESC;',
          ],
          expected: {
            columns: ['category', 'product_count', 'total_stock_units', 'highest_price_inr'],
            rows: [
              ['Accessories', 3, 210, 1899],
              ['Electronics', 3, 190, 6999],
              ['Apparel', 1, 90, 1499],
              ['Furniture', 2, 55, 8999],
              ['Footwear', 1, 50, 2999],
            ],
          },
        },
        {
          id: 53,
          title: 'Find total number of orders by payment_mode',
          difficulty: 'Medium',
          statement: 'Write a query to find the total number of orders by payment_mode and status.',
          answerSummary:
            'Grouping by two columns breaks down counts for every unique (payment_mode, status) combination.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    payment_mode,',
            '    status,',
            '    COUNT(*) AS order_count',
            'FROM orders',
            'GROUP BY payment_mode, status',
            'ORDER BY payment_mode, status;',
          ],
          expected: {
            columns: ['payment_mode', 'status', 'order_count'],
            rows: [
              ['COD', 'Cancelled', 1],
              ['COD', 'Delivered', 1],
              ['Credit Card', 'Cancelled', 1],
              ['Credit Card', 'Delivered', 3],
              ['Net Banking', 'Delivered', 2],
              ['UPI', 'Delivered', 5],
              ['UPI', 'Shipped', 1],
            ],
          },
        },
        {
          id: 54,
          title: 'Find total number of customers in each',
          difficulty: 'Medium',
          statement:
            'Write a query to find the total number of customers in each city, ordered from largest customer base to smallest.',
          answerSummary:
            'Adding city ASC as a tie-breaker guarantees deterministic ordering when cities have the same count.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    city,',
            '    COUNT(*) AS customer_count',
            'FROM customers',
            'GROUP BY city',
            'ORDER BY customer_count DESC, city ASC;',
          ],
          expected: {
            columns: ['city', 'customer_count'],
            rows: [
              ['Bengaluru', 2],
              ['Mumbai', 2],
              ['Chennai', 1],
              ['Delhi', 1],
              ['Hyderabad', 1],
              ['Jaipur', 1],
              ['Kolkata', 1],
              ['Pune', 1],
            ],
          },
        },
        {
          id: 55,
          title: 'Calculate the monthly order count for 2025',
          difficulty: 'Medium',
          statement:
            'Write a query to calculate the monthly order count for 2025 (extracting YYYY-MM from order_date).',
          answerSummary:
            "SUBSTR(order_date, 1, 7) extracts 'YYYY-MM' cleanly in SQLite, MySQL, and Oracle (in PostgreSQL use TO_CHAR(order_date, 'YYYY-MM')).",
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    SUBSTR(order_date, 1, 7) AS order_month,',
            '    COUNT(*) AS total_orders',
            'FROM orders',
            'GROUP BY SUBSTR(order_date, 1, 7)',
            'ORDER BY order_month;',
          ],
          expected: {
            columns: ['order_month', 'total_orders'],
            rows: [
              ['2025-01', 3],
              ['2025-02', 4],
              ['2025-03', 4],
              ['2025-04', 3],
            ],
          },
        },
      ],
    },
  ],
};
