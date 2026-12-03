import { BHARAT_STORE_TABLES_MAP } from '../data/bharatStore';
import type { SqlModule } from '../types/problem';

export const MODULE_2: SqlModule = {
  id: 'module-2',
  title: 'Module 2: SELECT & Filtering',
  description:
    'SELECT, aliases, WHERE, comparison/logical operators, IN, BETWEEN and LIKE. Filtering and projection are used in almost every SQL interview question. Interviewers test whether you can combine conditions cleanly without operator-precedence bugs.',
  subtopics: [
    {
      id: 'sub-2-1',
      title: '2.1 SELECT and Column/Table Aliases',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Selecting derived expressions, renaming output columns with AS, and using table aliases for clarity.',
      problems: [
        {
          id: 21,
          title: "Display each employee's name, monthly salary in",
          difficulty: 'Easy',
          statement:
            "Write a query to display each employee's name, monthly salary in INR, and calculated annual salary in INR using readable column aliases (employee_name, monthly_inr, annual_inr).",
          answerSummary:
            'Arithmetic expressions in SELECT create computed columns on the fly, and AS gives them clean business-friendly headers.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    emp_name AS employee_name,',
            '    salary_inr AS monthly_inr,',
            '    salary_inr * 12 AS annual_inr',
            'FROM employees;',
          ],
          expected: {
            columns: ['employee_name', 'monthly_inr', 'annual_inr'],
            rows: [
              ['Aarav Sharma', 180000, 2160000],
              ['Priya Nair', 120000, 1440000],
              ['John Miller', 120000, 1440000],
              ['Rohan Verma', 95000, 1140000],
              ['Ananya Iyer', 135000, 1620000],
              ['Vikram Patel', 75000, 900000],
              ['Emma Watson', 75000, 900000],
              ['Neha Kulkarni', 65000, 780000],
              ['Siddharth Joshi', 110000, 1320000],
              ['Sophia Kim', 80000, 960000],
              ['Kavya Reddy', 90000, 1080000],
              ['Arjun Mehta', 60000, 720000],
              ['Lucas Silva', 85000, 1020000],
              ['Pooja Singh', 55000, 660000],
            ],
          },
        },
        {
          id: 22,
          title: 'Write a query using a table alias',
          difficulty: 'Easy',
          statement:
            'Write a query using a table alias p on products to calculate the total inventory value (price_inr * stock_qty) for each product, aliased as inventory_value_inr.',
          answerSummary:
            'Table aliases shorten queries and become essential later when joining multiple tables.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    p.product_id,',
            '    p.product_name,',
            '    p.price_inr,',
            '    p.stock_qty,',
            '    p.price_inr * p.stock_qty AS inventory_value_inr',
            'FROM products AS p;',
          ],
          expected: {
            columns: [
              'product_id',
              'product_name',
              'price_inr',
              'stock_qty',
              'inventory_value_inr',
            ],
            rows: [
              [201, 'Wireless Mouse', 799, 120, 95880],
              [202, 'Mechanical Keyboard', 3499, 45, 157455],
              [203, 'Laptop Stand', 1299, 80, 103920],
              [204, 'USB-C Hub', 1899, 60, 113940],
              [205, 'Noise Cancelling Headphones', 6999, 25, 174975],
              [206, 'Cotton Kurta', 1499, 90, 134910],
              [207, 'Running Shoes', 2999, 50, 149950],
              [208, 'Office Chair', 8999, 15, 134985],
              [209, 'Desk Lamp', 1199, 40, 47960],
              [210, 'Leather Wallet', 999, 70, 69930],
            ],
          },
        },
        {
          id: 23,
          title: 'List distinct cities where customers are located,',
          difficulty: 'Easy',
          statement:
            'Write a query to list all distinct cities where customers are located, aliasing the column as customer_city.',
          answerSummary:
            'DISTINCT applies to the selected column(s) to remove duplicate city names from the output.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT DISTINCT city AS customer_city',
            'FROM customers',
            'ORDER BY customer_city;',
          ],
          expected: {
            columns: ['customer_city'],
            rows: [
              ['Bengaluru'],
              ['Chennai'],
              ['Delhi'],
              ['Hyderabad'],
              ['Jaipur'],
              ['Kolkata'],
              ['Mumbai'],
              ['Pune'],
            ],
          },
        },
        {
          id: 24,
          title: 'Compute line-item subtotal (quantity * unit_price...',
          difficulty: 'Easy',
          statement:
            'Write a query to compute line-item subtotal (quantity * unit_price_inr) for every row in order_items, aliased as line_total_inr.',
          answerSummary:
            'Multiplying quantity by unit price is a staple e-commerce calculation you will reuse in joins and aggregations.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    item_id,',
            '    order_id,',
            '    product_id,',
            '    quantity,',
            '    unit_price_inr,',
            '    quantity * unit_price_inr AS line_total_inr',
            'FROM order_items',
            'LIMIT 8;',
          ],
          expected: {
            columns: [
              'item_id',
              'order_id',
              'product_id',
              'quantity',
              'unit_price_inr',
              'line_total_inr',
            ],
            rows: [
              [1, 1001, 202, 1, 3499, 3499],
              [2, 1001, 201, 2, 799, 1598],
              [3, 1002, 206, 2, 1499, 2998],
              [4, 1003, 208, 1, 8999, 8999],
              [5, 1003, 203, 2, 1299, 2598],
              [6, 1004, 204, 1, 1899, 1899],
              [7, 1004, 209, 1, 1199, 1199],
              [8, 1005, 207, 1, 2999, 2999],
            ],
          },
        },
        {
          id: 25,
          title: "Show each product's price after an 18%",
          difficulty: 'Easy',
          statement:
            "Write a query to show each product's price after an 18% GST addition (price_inr * 1.18), rounded to 2 decimal places and aliased as price_with_gst_inr.",
          answerSummary: 'ROUND(expr, 2) keeps INR currency outputs neat to two decimal places.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    product_name,',
            '    price_inr AS base_price_inr,',
            '    ROUND(price_inr * 1.18, 2) AS price_with_gst_inr',
            'FROM products;',
          ],
          expected: {
            columns: ['product_name', 'base_price_inr', 'price_with_gst_inr'],
            rows: [
              ['Wireless Mouse', 799, 942.82],
              ['Mechanical Keyboard', 3499, 4128.82],
              ['Laptop Stand', 1299, 1532.82],
              ['USB-C Hub', 1899, 2240.82],
              ['Noise Cancelling Headphones', 6999, 8258.82],
              ['Cotton Kurta', 1499, 1768.82],
              ['Running Shoes', 2999, 3538.82],
              ['Office Chair', 8999, 10618.82],
              ['Desk Lamp', 1199, 1414.82],
              ['Leather Wallet', 999, 1178.82],
            ],
          },
        },
      ],
    },
    {
      id: 'sub-2-2',
      title: '2.2 WHERE Clause & Comparison Operators',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Filtering rows using =, != (or <>), >, <, >=, and <= on numbers, text, and dates.',
      problems: [
        {
          id: 26,
          title: 'Find employees whose monthly salary is greater',
          difficulty: 'Easy',
          statement:
            'Write a query to find all employees whose monthly salary is greater than or equal to 1,00,000 INR.',
          answerSummary:
            'The WHERE clause filters rows before any grouping or sorting happens. Write numbers without commas (100000).',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT emp_id, emp_name, role, salary_inr',
            'FROM employees',
            'WHERE salary_inr >= 100000;',
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'role', 'salary_inr'],
            rows: [
              [101, 'Aarav Sharma', 'Engineering Head', 180000],
              [102, 'Priya Nair', 'Senior Developer', 120000],
              [103, 'John Miller', 'Senior Developer', 120000],
              [105, 'Ananya Iyer', 'Sales Manager', 135000],
              [109, 'Siddharth Joshi', 'Marketing Lead', 110000],
            ],
          },
        },
        {
          id: 27,
          title: "List orders whose status is NOT 'Delivered'",
          difficulty: 'Easy',
          statement: "Write a query to list all orders whose status is NOT 'Delivered'.",
          answerSummary: "Both != and <> mean 'not equal to' in SQL.",
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT order_id, customer_id, order_date, status, payment_mode',
            'FROM orders',
            "WHERE status != 'Delivered';",
          ],
          expected: {
            columns: ['order_id', 'customer_id', 'order_date', 'status', 'payment_mode'],
            rows: [
              [1005, 4, '2025-02-14', 'Cancelled', 'COD'],
              [1009, 7, '2025-03-11', 'Shipped', 'UPI'],
              [1013, 6, '2025-04-09', 'Cancelled', 'Credit Card'],
            ],
          },
        },
        {
          id: 28,
          title: "Find products in the 'Electronics' category priced",
          difficulty: 'Easy',
          statement:
            "Write a query to find all products in the 'Electronics' category priced strictly below 5,000 INR.",
          answerSummary:
            "String values must be wrapped in single quotes ('Electronics'), whereas numeric comparisons use plain numbers.",
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT product_id, product_name, price_inr, stock_qty',
            'FROM products',
            "WHERE category = 'Electronics' AND price_inr < 5000;",
          ],
          expected: {
            columns: ['product_id', 'product_name', 'price_inr', 'stock_qty'],
            rows: [
              [201, 'Wireless Mouse', 799, 120],
              [202, 'Mechanical Keyboard', 3499, 45],
            ],
          },
        },
        {
          id: 29,
          title: 'Find employees who were hired on or',
          difficulty: 'Easy',
          statement: "Write a query to find all employees who were hired on or after '2023-01-01'.",
          answerSummary:
            'ISO date format (YYYY-MM-DD) compares chronologically using standard <, <=, >, >= operators.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT emp_id, emp_name, role, hire_date, salary_inr',
            'FROM employees',
            "WHERE hire_date >= '2023-01-01'",
            'ORDER BY hire_date;',
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'role', 'hire_date', 'salary_inr'],
            rows: [
              [104, 'Rohan Verma', 'Backend Developer', '2023-02-20', 95000],
              [106, 'Vikram Patel', 'Sales Executive', '2023-05-12', 75000],
              [107, 'Emma Watson', 'Sales Executive', '2023-07-18', 75000],
              [113, 'Lucas Silva', 'QA Engineer', '2023-08-22', 85000],
              [110, 'Sophia Kim', 'Content Strategist', '2023-11-03', 80000],
              [108, 'Neha Kulkarni', 'Sales Executive', '2024-01-10', 65000],
              [112, 'Arjun Mehta', 'Recruiter', '2024-03-01', 60000],
              [114, 'Pooja Singh', 'Freelance Analyst', '2024-06-01', 55000],
            ],
          },
        },
        {
          id: 30,
          title: 'Identify low-stock products where stock_qty is less',
          difficulty: 'Easy',
          statement:
            'Write a query to identify low-stock products where stock_qty is less than or equal to 45 units.',
          answerSummary: 'Inventory alert queries typically use <= against a reorder threshold.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT product_id, product_name, category, stock_qty',
            'FROM products',
            'WHERE stock_qty <= 45',
            'ORDER BY stock_qty ASC;',
          ],
          expected: {
            columns: ['product_id', 'product_name', 'category', 'stock_qty'],
            rows: [
              [208, 'Office Chair', 'Furniture', 15],
              [205, 'Noise Cancelling Headphones', 'Electronics', 25],
              [209, 'Desk Lamp', 'Furniture', 40],
              [202, 'Mechanical Keyboard', 'Electronics', 45],
            ],
          },
        },
      ],
    },
    {
      id: 'sub-2-3',
      title: '2.3 Logical Operators (AND, OR, NOT)',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Combining multiple conditions safely using parentheses to avoid AND/OR precedence mistakes.',
      problems: [
        {
          id: 31,
          title: 'Find employees in department 10 (Engineering) who',
          difficulty: 'Easy',
          statement:
            'Write a query to find all employees in department 10 (Engineering) who earn more than 90,000 INR.',
          answerSummary: 'AND requires both conditions to be true for a row to be included.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT emp_id, emp_name, dept_id, role, salary_inr',
            'FROM employees',
            'WHERE dept_id = 10 AND salary_inr > 90000;',
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'dept_id', 'role', 'salary_inr'],
            rows: [
              [101, 'Aarav Sharma', 10, 'Engineering Head', 180000],
              [102, 'Priya Nair', 10, 'Senior Developer', 120000],
              [103, 'John Miller', 10, 'Senior Developer', 120000],
              [104, 'Rohan Verma', 10, 'Backend Developer', 95000],
            ],
          },
        },
        {
          id: 32,
          title: "Find customers who live in either 'Mumbai'",
          difficulty: 'Easy',
          statement:
            "Write a query to find customers who live in either 'Mumbai' or 'Bengaluru' AND belong to the 'Premium' segment (watch operator precedence!).",
          answerSummary:
            'AND binds tighter than OR. Without parentheses, SQL would return ALL Mumbai customers regardless of segment!',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT customer_id, full_name, city, segment',
            'FROM customers',
            "WHERE (city = 'Mumbai' OR city = 'Bengaluru')",
            "  AND segment = 'Premium';",
          ],
          expected: {
            columns: ['customer_id', 'full_name', 'city', 'segment'],
            rows: [
              [1, 'Rajesh Gupta', 'Mumbai', 'Premium'],
              [6, 'Olivia Martin', 'Mumbai', 'Premium'],
            ],
          },
        },
        {
          id: 33,
          title: "Find orders placed using 'UPI' that were",
          difficulty: 'Easy',
          statement:
            "Write a query to find all orders placed using 'UPI' that were 'Delivered' with a discount greater than or equal to 200 INR.",
          answerSummary: 'Chaining multiple AND conditions narrows the result set step by step.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT order_id, customer_id, order_date, discount_inr, payment_mode',
            'FROM orders',
            "WHERE payment_mode = 'UPI'",
            "  AND status = 'Delivered'",
            '  AND discount_inr >= 200;',
          ],
          expected: {
            columns: ['order_id', 'customer_id', 'order_date', 'discount_inr', 'payment_mode'],
            rows: [
              [1001, 1, '2025-01-12', 500, 'UPI'],
              [1004, 1, '2025-02-05', 200, 'UPI'],
              [1012, 5, '2025-04-03', 400, 'UPI'],
            ],
          },
        },
        {
          id: 34,
          title: 'List employees who are NOT based in',
          difficulty: 'Easy',
          statement:
            "Write a query to list all employees who are NOT based in 'Bengaluru' and NOT in department 40.",
          answerSummary:
            'Notice that employee 114 (Pooja Singh) has dept_id IS NULL, and in SQL NULL != 40 evaluates to UNKNOWN so she is excluded unless handled with OR dept_id IS NULL. Good interview discussion point!',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT emp_id, emp_name, dept_id, city',
            'FROM employees',
            "WHERE NOT (city = 'Bengaluru') AND dept_id != 40;",
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'dept_id', 'city'],
            rows: [
              [105, 'Ananya Iyer', 20, 'Mumbai'],
              [106, 'Vikram Patel', 20, 'Mumbai'],
              [107, 'Emma Watson', 20, 'Mumbai'],
              [108, 'Neha Kulkarni', 20, 'Pune'],
              [109, 'Siddharth Joshi', 30, 'Delhi'],
              [110, 'Sophia Kim', 30, 'Delhi'],
              [113, 'Lucas Silva', 10, 'Hyderabad'],
            ],
          },
        },
        {
          id: 35,
          title: 'Find products that are either in the',
          difficulty: 'Easy',
          statement:
            "Write a query to find products that are either in the 'Furniture' category OR priced above 5,000 INR.",
          answerSummary: 'OR includes a row if at least one of the conditions is true.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT product_id, product_name, category, price_inr',
            'FROM products',
            "WHERE category = 'Furniture' OR price_inr > 5000;",
          ],
          expected: {
            columns: ['product_id', 'product_name', 'category', 'price_inr'],
            rows: [
              [205, 'Noise Cancelling Headphones', 'Electronics', 6999],
              [208, 'Office Chair', 'Furniture', 8999],
              [209, 'Desk Lamp', 'Furniture', 1199],
            ],
          },
        },
      ],
    },
    {
      id: 'sub-2-4',
      title: '2.4 IN, BETWEEN, and LIKE Pattern Matching',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Cleaner multi-value filtering with IN, inclusive range checks with BETWEEN, and wildcard text searches with LIKE.',
      problems: [
        {
          id: 36,
          title: 'Write a query using IN to find',
          difficulty: 'Easy',
          statement:
            "Write a query using IN to find all customers located in 'Mumbai', 'Delhi', or 'Pune'.",
          answerSummary:
            'IN is a cleaner, shorter alternative to writing multiple OR conditions on the same column.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT customer_id, full_name, city, segment',
            'FROM customers',
            "WHERE city IN ('Mumbai', 'Delhi', 'Pune');",
          ],
          expected: {
            columns: ['customer_id', 'full_name', 'city', 'segment'],
            rows: [
              [1, 'Rajesh Gupta', 'Mumbai', 'Premium'],
              [2, 'Sneha Deshmukh', 'Pune', 'Regular'],
              [5, 'Karan Malhotra', 'Delhi', 'Premium'],
              [6, 'Olivia Martin', 'Mumbai', 'Premium'],
            ],
          },
        },
        {
          id: 37,
          title: 'Write a query using BETWEEN to find',
          difficulty: 'Easy',
          statement:
            'Write a query using BETWEEN to find employees whose monthly salary is between 70,000 INR and 1,20,000 INR (inclusive).',
          answerSummary: 'BETWEEN is always inclusive of both boundary values (70000 and 120000).',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT emp_id, emp_name, role, salary_inr',
            'FROM employees',
            'WHERE salary_inr BETWEEN 70000 AND 120000',
            'ORDER BY salary_inr DESC;',
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'role', 'salary_inr'],
            rows: [
              [102, 'Priya Nair', 'Senior Developer', 120000],
              [103, 'John Miller', 'Senior Developer', 120000],
              [109, 'Siddharth Joshi', 'Marketing Lead', 110000],
              [104, 'Rohan Verma', 'Backend Developer', 95000],
              [111, 'Kavya Reddy', 'HR Manager', 90000],
              [113, 'Lucas Silva', 'QA Engineer', 85000],
              [110, 'Sophia Kim', 'Content Strategist', 80000],
              [106, 'Vikram Patel', 'Sales Executive', 75000],
              [107, 'Emma Watson', 'Sales Executive', 75000],
            ],
          },
        },
        {
          id: 38,
          title: 'Write a query using BETWEEN to fetch',
          difficulty: 'Easy',
          statement:
            "Write a query using BETWEEN to fetch all orders placed in February 2025 ('2025-02-01' to '2025-02-28').",
          answerSummary:
            "BETWEEN works cleanly on DATE columns as long as dates follow 'YYYY-MM-DD' format.",
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT order_id, customer_id, order_date, status, payment_mode',
            'FROM orders',
            "WHERE order_date BETWEEN '2025-02-01' AND '2025-02-28'",
            'ORDER BY order_date;',
          ],
          expected: {
            columns: ['order_id', 'customer_id', 'order_date', 'status', 'payment_mode'],
            rows: [
              [1004, 1, '2025-02-05', 'Delivered', 'UPI'],
              [1005, 4, '2025-02-14', 'Cancelled', 'COD'],
              [1006, 5, '2025-02-20', 'Delivered', 'Net Banking'],
              [1007, 6, '2025-02-26', 'Delivered', 'Credit Card'],
            ],
          },
        },
        {
          id: 39,
          title: 'Write a query using LIKE to find',
          difficulty: 'Easy',
          statement:
            'Write a query using LIKE to find all customers whose email address uses Gmail (@gmail.com).',
          answerSummary:
            "% matches zero or more characters, so '%@gmail.com' finds any string ending with @gmail.com. Rows with NULL email are automatically skipped.",
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT customer_id, full_name, email',
            'FROM customers',
            "WHERE email LIKE '%@gmail.com';",
          ],
          expected: {
            columns: ['customer_id', 'full_name', 'email'],
            rows: [
              [1, 'Rajesh Gupta', 'rajesh.gupta@gmail.com'],
              [5, 'Karan Malhotra', 'karan.m@gmail.com'],
              [6, 'Olivia Martin', 'olivia.martin@gmail.com'],
              [8, 'Divya Menon', 'divya.menon@gmail.com'],
              [10, 'Daniel Lee', 'daniel.lee@gmail.com'],
            ],
          },
        },
        {
          id: 40,
          title: 'Write a query using LIKE to find',
          difficulty: 'Easy',
          statement:
            "Write a query using LIKE to find all employees whose role contains the word 'Developer' or whose name starts with 'A'.",
          answerSummary:
            "'A%' matches names beginning with A, while '%Developer%' matches the word Developer anywhere inside the role string.",
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT emp_id, emp_name, role, salary_inr',
            'FROM employees',
            "WHERE role LIKE '%Developer%'",
            "   OR emp_name LIKE 'A%';",
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'role', 'salary_inr'],
            rows: [
              [101, 'Aarav Sharma', 'Engineering Head', 180000],
              [102, 'Priya Nair', 'Senior Developer', 120000],
              [103, 'John Miller', 'Senior Developer', 120000],
              [104, 'Rohan Verma', 'Backend Developer', 95000],
              [105, 'Ananya Iyer', 'Sales Manager', 135000],
              [112, 'Arjun Mehta', 'Recruiter', 60000],
            ],
          },
        },
      ],
    },
  ],
};
