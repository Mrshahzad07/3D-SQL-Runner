import { BHARAT_STORE_TABLES_MAP } from '../data/bharatStore';
import type { SqlModule } from '../types/problem';

export const MODULE_4: SqlModule = {
  id: 'module-4',
  title: 'Module 4: HAVING & Conditional Analysis',
  description:
    'HAVING, CASE expressions and grouped business questions. Interviewers love Module 4 because it separates beginners from job-ready candidates: knowing WHEN to use WHERE vs HAVING and how to build conditional KPIs using CASE WHEN inside SUM/COUNT.',
  subtopics: [
    {
      id: 'sub-4-1',
      title: '4.1 HAVING Clause (Filtering Groups vs WHERE)',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Filtering aggregated groups with HAVING and combining row-level WHERE with group-level HAVING.',
      problems: [
        {
          id: 56,
          title: 'Find dept_ids that have 3 or more',
          difficulty: 'Medium',
          statement: 'Write a query to find all dept_ids that have 3 or more employees.',
          answerSummary:
            'WHERE cannot check COUNT(*) >= 3 because aggregates are computed after WHERE. HAVING filters the groups created by GROUP BY.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT dept_id, COUNT(*) AS emp_count',
            'FROM employees',
            'WHERE dept_id IS NOT NULL',
            'GROUP BY dept_id',
            'HAVING COUNT(*) >= 3;',
          ],
          expected: {
            columns: ['dept_id', 'emp_count'],
            rows: [
              [10, 5],
              [20, 4],
            ],
          },
        },
        {
          id: 57,
          title: 'Find product categories whose average product price',
          difficulty: 'Medium',
          statement:
            'Write a query to find product categories whose average product price exceeds 2,000 INR.',
          answerSummary:
            'HAVING filters groups based on aggregate metrics like AVG, SUM, MIN, or MAX.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    category,',
            '    COUNT(*) AS product_count,',
            '    ROUND(AVG(price_inr), 2) AS avg_price_inr',
            'FROM products',
            'GROUP BY category',
            'HAVING AVG(price_inr) > 2000',
            'ORDER BY avg_price_inr DESC;',
          ],
          expected: {
            columns: ['category', 'product_count', 'avg_price_inr'],
            rows: [
              ['Furniture', 2, 5099],
              ['Electronics', 3, 3765.67],
              ['Footwear', 1, 2999],
            ],
          },
        },
        {
          id: 58,
          title: 'Find repeat customers (customer IDs who have',
          difficulty: 'Medium',
          statement:
            "Write a query to find repeat customers (customer IDs who have placed 2 or more 'Delivered' orders).",
          answerSummary:
            "Notice the execution order: WHERE filters 'Delivered' rows first, GROUP BY groups by customer_id, and HAVING keeps only repeat buyers (>= 2 orders).",
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    customer_id,',
            '    COUNT(*) AS delivered_orders',
            'FROM orders',
            "WHERE status = 'Delivered'",
            'GROUP BY customer_id',
            'HAVING COUNT(*) >= 2',
            'ORDER BY delivered_orders DESC;',
          ],
          expected: {
            columns: ['customer_id', 'delivered_orders'],
            rows: [
              [1, 3],
              [2, 2],
              [3, 2],
              [5, 2],
            ],
          },
        },
        {
          id: 59,
          title: "Find cities where the company's total monthly",
          difficulty: 'Medium',
          statement:
            "Write a query to find cities where the company's total monthly employee payroll exceeds 2,00,000 INR.",
          answerSummary: 'HAVING SUM(salary_inr) > 200000 keeps only high-payroll hub cities.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    city,',
            '    COUNT(*) AS emp_count,',
            '    SUM(salary_inr) AS total_payroll_inr',
            'FROM employees',
            'GROUP BY city',
            'HAVING SUM(salary_inr) > 200000',
            'ORDER BY total_payroll_inr DESC;',
          ],
          expected: {
            columns: ['city', 'emp_count', 'total_payroll_inr'],
            rows: [
              ['Bengaluru', 4, 515000],
              ['Mumbai', 3, 285000],
              ['Pune', 3, 215000],
            ],
          },
        },
        {
          id: 60,
          title: 'Find product IDs from order_items that have',
          difficulty: 'Medium',
          statement:
            'Write a query to find product IDs from order_items that have sold a total quantity of at least 3 units across all orders.',
          answerSummary:
            'Useful for identifying fast-moving SKUs before joining back to the product catalog.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    product_id,',
            '    SUM(quantity) AS total_units_sold',
            'FROM order_items',
            'GROUP BY product_id',
            'HAVING SUM(quantity) >= 3',
            'ORDER BY total_units_sold DESC;',
          ],
          expected: {
            columns: ['product_id', 'total_units_sold'],
            rows: [
              [201, 6],
              [206, 4],
              [202, 3],
              [203, 3],
              [204, 3],
              [209, 3],
            ],
          },
        },
      ],
    },
    {
      id: 'sub-4-2',
      title: '4.2 CASE Expressions (Conditional Bucketing & Labels)',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Building SQL if-else logic to classify salaries, product price tiers, and stock alerts.',
      problems: [
        {
          id: 61,
          title: "Categorize each employee's salary into 'High' (>=",
          difficulty: 'Medium',
          statement:
            "Write a query to categorize each employee's salary into 'High' (>= 1,20,000 INR), 'Mid' (75,000 to 1,19,999 INR), or 'Entry' (< 75,000 INR).",
          answerSummary:
            'CASE WHEN evaluates conditions top-to-bottom and stops at the first matching branch.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    emp_name,',
            '    salary_inr,',
            '    CASE',
            "        WHEN salary_inr >= 120000 THEN 'High'",
            "        WHEN salary_inr >= 75000 THEN 'Mid'",
            "        ELSE 'Entry'",
            '    END AS salary_band',
            'FROM employees',
            'ORDER BY salary_inr DESC;',
          ],
          expected: {
            columns: ['emp_name', 'salary_inr', 'salary_band'],
            rows: [
              ['Aarav Sharma', 180000, 'High'],
              ['Ananya Iyer', 135000, 'High'],
              ['Priya Nair', 120000, 'High'],
              ['John Miller', 120000, 'High'],
              ['Siddharth Joshi', 110000, 'Mid'],
              ['Rohan Verma', 95000, 'Mid'],
              ['Kavya Reddy', 90000, 'Mid'],
              ['Lucas Silva', 85000, 'Mid'],
              ['Sophia Kim', 80000, 'Mid'],
              ['Vikram Patel', 75000, 'Mid'],
              ['Emma Watson', 75000, 'Mid'],
              ['Neha Kulkarni', 65000, 'Entry'],
              ['Arjun Mehta', 60000, 'Entry'],
              ['Pooja Singh', 55000, 'Entry'],
            ],
          },
        },
        {
          id: 62,
          title: 'Tag each product with a stock status:',
          difficulty: 'Medium',
          statement:
            "Write a query to tag each product with a stock status: 'Low Stock' (< 30 units), 'Moderate' (30 to 70 units), or 'Healthy' (> 70 units).",
          answerSummary:
            'Operational dashboards rely heavily on CASE WHEN labels to flag inventory risks.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    product_name,',
            '    stock_qty,',
            '    CASE',
            "        WHEN stock_qty < 30 THEN 'Low Stock'",
            "        WHEN stock_qty <= 70 THEN 'Moderate'",
            "        ELSE 'Healthy'",
            '    END AS stock_status',
            'FROM products',
            'ORDER BY stock_qty ASC;',
          ],
          expected: {
            columns: ['product_name', 'stock_qty', 'stock_status'],
            rows: [
              ['Office Chair', 15, 'Low Stock'],
              ['Noise Cancelling Headphones', 25, 'Low Stock'],
              ['Desk Lamp', 40, 'Moderate'],
              ['Mechanical Keyboard', 45, 'Moderate'],
              ['Running Shoes', 50, 'Moderate'],
              ['USB-C Hub', 60, 'Moderate'],
              ['Leather Wallet', 70, 'Moderate'],
              ['Laptop Stand', 80, 'Healthy'],
              ['Cotton Kurta', 90, 'Healthy'],
              ['Wireless Mouse', 120, 'Healthy'],
            ],
          },
        },
        {
          id: 63,
          title: "Label orders as 'Discounted' if discount_inr >",
          difficulty: 'Medium',
          statement:
            "Write a query to label orders as 'Discounted' if discount_inr > 0, otherwise 'Full Price' (handling NULL discounts safely).",
          answerSummary:
            "When discount_inr is NULL, discount_inr > 0 is UNKNOWN, so execution naturally falls into the ELSE 'Full Price' branch.",
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    order_id,',
            '    status,',
            '    discount_inr,',
            '    CASE',
            "        WHEN discount_inr > 0 THEN 'Discounted'",
            "        ELSE 'Full Price'",
            '    END AS pricing_type',
            'FROM orders',
            'ORDER BY order_id;',
          ],
          expected: {
            columns: ['order_id', 'status', 'discount_inr', 'pricing_type'],
            rows: [
              [1001, 'Delivered', 500, 'Discounted'],
              [1002, 'Delivered', null, 'Full Price'],
              [1003, 'Delivered', 1000, 'Discounted'],
              [1004, 'Delivered', 200, 'Discounted'],
              [1005, 'Cancelled', null, 'Full Price'],
              [1006, 'Delivered', 300, 'Discounted'],
              [1007, 'Delivered', 500, 'Discounted'],
              [1008, 'Delivered', null, 'Full Price'],
              [1009, 'Shipped', 100, 'Discounted'],
              [1010, 'Delivered', 800, 'Discounted'],
              [1011, 'Delivered', null, 'Full Price'],
              [1012, 'Delivered', 400, 'Discounted'],
              [1013, 'Cancelled', null, 'Full Price'],
              [1014, 'Delivered', 150, 'Discounted'],
            ],
          },
        },
        {
          id: 64,
          title: "Calculate each employee's effective bonus in INR:",
          difficulty: 'Medium',
          statement:
            "Write a query to calculate each employee's effective bonus in INR: if bonus_inr is NULL, assume a default festival bonus of 5,000 INR.",
          answerSummary:
            'Using CASE WHEN ... IS NULL gives full control over conditional replacements.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    emp_name,',
            '    salary_inr,',
            '    bonus_inr,',
            '    CASE',
            '        WHEN bonus_inr IS NULL THEN 5000.00',
            '        ELSE bonus_inr',
            '    END AS effective_bonus_inr',
            'FROM employees;',
          ],
          expected: {
            columns: ['emp_name', 'salary_inr', 'bonus_inr', 'effective_bonus_inr'],
            rows: [
              ['Aarav Sharma', 180000, 25000, 25000],
              ['Priya Nair', 120000, 15000, 15000],
              ['John Miller', 120000, 12000, 12000],
              ['Rohan Verma', 95000, null, 5000],
              ['Ananya Iyer', 135000, 20000, 20000],
              ['Vikram Patel', 75000, 10000, 10000],
              ['Emma Watson', 75000, 8000, 8000],
              ['Neha Kulkarni', 65000, null, 5000],
              ['Siddharth Joshi', 110000, 15000, 15000],
              ['Sophia Kim', 80000, 5000, 5000],
              ['Kavya Reddy', 90000, 10000, 10000],
              ['Arjun Mehta', 60000, null, 5000],
              ['Lucas Silva', 85000, 7000, 7000],
              ['Pooja Singh', 55000, null, 5000],
            ],
          },
        },
        {
          id: 65,
          title: "Group products into INR price tiers ('Budget",
          difficulty: 'Medium',
          statement:
            "Write a query to group products into INR price tiers ('Budget (<1500)', 'Mid-Range (1500-4999)', 'Premium (5000+)') and count how many products fall in each tier.",
          answerSummary:
            'Grouping by a CASE expression lets you turn continuous prices into clean histogram buckets.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    CASE',
            "        WHEN price_inr < 1500 THEN 'Budget (<1500)'",
            "        WHEN price_inr < 5000 THEN 'Mid-Range (1500-4999)'",
            "        ELSE 'Premium (5000+)'",
            '    END AS price_tier,',
            '    COUNT(*) AS product_count',
            'FROM products',
            'GROUP BY',
            '    CASE',
            "        WHEN price_inr < 1500 THEN 'Budget (<1500)'",
            "        WHEN price_inr < 5000 THEN 'Mid-Range (1500-4999)'",
            "        ELSE 'Premium (5000+)'",
            '    END;',
          ],
          expected: {
            columns: ['price_tier', 'product_count'],
            rows: [
              ['Budget (<1500)', 5],
              ['Mid-Range (1500-4999)', 3],
              ['Premium (5000+)', 2],
            ],
          },
        },
      ],
    },
    {
      id: 'sub-4-3',
      title: '4.3 Grouped Business Questions (CASE + Aggregates)',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Conditional counting/summing (SQL pivoting) to answer real business questions in a single pass.',
      problems: [
        {
          id: 66,
          title: 'Show, for each payment_mode, total orders, delivered',
          difficulty: 'Medium',
          statement:
            'Write a query to show, for each payment_mode, total orders, delivered orders, and cancelled orders side-by-side in columns (conditional aggregation).',
          answerSummary:
            'SUM(CASE WHEN condition THEN 1 ELSE 0 END) is one of the top 5 most-tested SQL interview patterns for pivoting metrics into columns!',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    payment_mode,',
            '    COUNT(*) AS total_orders,',
            "    SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END) AS delivered_orders,",
            "    SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_orders",
            'FROM orders',
            'GROUP BY payment_mode',
            'ORDER BY total_orders DESC;',
          ],
          expected: {
            columns: ['payment_mode', 'total_orders', 'delivered_orders', 'cancelled_orders'],
            rows: [
              ['UPI', 6, 5, 0],
              ['Credit Card', 4, 3, 1],
              ['COD', 2, 1, 1],
              ['Net Banking', 2, 2, 0],
            ],
          },
        },
        {
          id: 67,
          title: 'Compute the delivery success rate (%) for',
          difficulty: 'Medium',
          statement:
            'Write a query to compute the delivery success rate (%) for each payment_mode, rounded to 1 decimal place.',
          answerSummary:
            'Multiplying by 100.0 (a decimal) prevents integer division truncation in SQLite and PostgreSQL.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    payment_mode,',
            '    COUNT(*) AS total_orders,',
            "    ROUND(100.0 * SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END) / COUNT(*), 1) AS delivery_rate_pct",
            'FROM orders',
            'GROUP BY payment_mode',
            'ORDER BY delivery_rate_pct DESC;',
          ],
          expected: {
            columns: ['payment_mode', 'total_orders', 'delivery_rate_pct'],
            rows: [
              ['Net Banking', 2, 100],
              ['UPI', 6, 83.3],
              ['Credit Card', 4, 75],
              ['COD', 2, 50],
            ],
          },
        },
        {
          id: 68,
          title: 'Summarize employee headcount per dept_id, split into',
          difficulty: 'Medium',
          statement:
            "Write a query to summarize employee headcount per dept_id, split into 'Senior (>=1L INR)' vs 'Other (<1L INR)' counts, keeping only departments with at least 2 total employees.",
          answerSummary:
            'Combines WHERE, GROUP BY, conditional SUM(CASE...), and HAVING in one clean business report.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    dept_id,',
            '    SUM(CASE WHEN salary_inr >= 100000 THEN 1 ELSE 0 END) AS senior_earners,',
            '    SUM(CASE WHEN salary_inr < 100000 THEN 1 ELSE 0 END) AS other_earners,',
            '    COUNT(*) AS total_emp',
            'FROM employees',
            'WHERE dept_id IS NOT NULL',
            'GROUP BY dept_id',
            'HAVING COUNT(*) >= 2;',
          ],
          expected: {
            columns: ['dept_id', 'senior_earners', 'other_earners', 'total_emp'],
            rows: [
              [10, 3, 2, 5],
              [20, 1, 3, 4],
              [30, 1, 1, 2],
              [40, 0, 2, 2],
            ],
          },
        },
        {
          id: 69,
          title: 'Calculate the total number of customers by',
          difficulty: 'Medium',
          statement:
            'Write a query to calculate the total number of customers by segment and show how many in each segment have a valid email vs missing email.',
          answerSummary:
            'Data quality audits often pair GROUP BY with conditional counts to pinpoint which segment has missing contact data.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    segment,',
            '    COUNT(*) AS total_customers,',
            '    SUM(CASE WHEN email IS NOT NULL THEN 1 ELSE 0 END) AS has_email,',
            '    SUM(CASE WHEN email IS NULL THEN 1 ELSE 0 END) AS missing_email',
            'FROM customers',
            'GROUP BY segment;',
          ],
          expected: {
            columns: ['segment', 'total_customers', 'has_email', 'missing_email'],
            rows: [
              ['Premium', 3, 3, 0],
              ['Regular', 5, 3, 2],
              ['Corporate', 2, 2, 0],
            ],
          },
        },
        {
          id: 70,
          title: 'Find which customer segment has at least',
          difficulty: 'Medium',
          statement:
            'Write a query to find which customer segment has at least 3 customers AND at least 1 customer with a missing email (or find segments having >= 2 customers with Gmail addresses).',
          answerSummary:
            'You can use a conditional SUM inside HAVING to filter groups by a subset metric.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    segment,',
            '    COUNT(*) AS total_customers,',
            "    SUM(CASE WHEN email LIKE '%@gmail.com' THEN 1 ELSE 0 END) AS gmail_users",
            'FROM customers',
            'GROUP BY segment',
            "HAVING SUM(CASE WHEN email LIKE '%@gmail.com' THEN 1 ELSE 0 END) >= 2;",
          ],
          expected: {
            columns: ['segment', 'total_customers', 'gmail_users'],
            rows: [['Premium', 3, 3]],
          },
        },
      ],
    },
  ],
};
