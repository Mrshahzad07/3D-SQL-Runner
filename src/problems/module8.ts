import { BHARAT_STORE_TABLES_MAP } from '../data/bharatStore';
import type { SqlModule } from '../types/problem';

export const MODULE_8: SqlModule = {
  id: 'module-8',
  title: 'Module 8: Data Cleaning Queries',
  description:
    'NULL handling, COALESCE, duplicate detection and basic transformation queries. Real-world company data is messy: missing emails, NULL bonuses, extra spaces, mixed casing, and duplicate leads. Module 8 prepares you for practical data-cleaning interview tasks.',
  subtopics: [
    {
      id: 'sub-8-1',
      title: '8.1 NULL Handling',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Finding missing values with IS NULL / IS NOT NULL and avoiding NULL arithmetic/comparison traps.',
      problems: [
        {
          id: 121,
          title: 'Identify all customers in customers who have',
          difficulty: 'Medium',
          statement:
            'Write a query to identify all customers in customers who have a missing (NULL) email address so the CRM team can follow up.',
          answerSummary: 'Always use IS NULL (never = NULL) to locate missing values.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT customer_id, full_name, city, segment',
            'FROM customers',
            'WHERE email IS NULL;',
          ],
          expected: {
            columns: ['customer_id', 'full_name', 'city', 'segment'],
            rows: [
              [4, 'Meera Krishnan', 'Chennai', 'Regular'],
              [9, 'Harsh Vardhan', 'Jaipur', 'Regular'],
            ],
          },
        },
        {
          id: 122,
          title: 'Write a query on raw_customer_leads to count',
          difficulty: 'Medium',
          statement:
            'Write a query on raw_customer_leads to count missing values (NULLs) in email, phone, and city in a single data-profiling report.',
          answerSummary:
            'A single-pass NULL audit summarizes data completeness across multiple columns at once.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    COUNT(*) AS total_leads,',
            '    SUM(CASE WHEN email IS NULL THEN 1 ELSE 0 END) AS missing_emails,',
            '    SUM(CASE WHEN phone IS NULL THEN 1 ELSE 0 END) AS missing_phones,',
            '    SUM(CASE WHEN city IS NULL THEN 1 ELSE 0 END) AS missing_cities',
            'FROM raw_customer_leads;',
          ],
          expected: {
            columns: ['total_leads', 'missing_emails', 'missing_phones', 'missing_cities'],
            rows: [[8, 1, 1, 1]],
          },
        },
        {
          id: 123,
          title: 'Fetch all raw_customer_leads that have BOTH a',
          difficulty: 'Medium',
          statement:
            'Write a query to fetch all raw_customer_leads that have BOTH a valid email AND a valid phone number (IS NOT NULL).',
          answerSummary:
            'Filtering for complete contact records before running marketing campaigns prevents wasted outreach.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT lead_id, lead_name, email, phone, city',
            'FROM raw_customer_leads',
            'WHERE email IS NOT NULL',
            '  AND phone IS NOT NULL;',
          ],
          expected: {
            columns: ['lead_id', 'lead_name', 'email', 'phone', 'city'],
            rows: [
              [1, ' Nikhil Kapoor ', 'NIKHIL.K@GMAIL.COM', '98765-43210', 'mumbai'],
              [2, 'Nikhil Kapoor', 'nikhil.k@gmail.com', '98765-43210', 'Mumbai'],
              [3, ' Sarah Thomas', 'sarah.t@outlook.com ', '91234 56789', null],
              [5, 'Manish Tiwari', 'manish.tiwari@gmail.com', '99887-76655', 'Delhi'],
              [7, 'Alex Carter', 'alex.carter@gmail.com', '90011-22334', 'bengaluru'],
              [8, 'Alex Carter', 'alex.carter@gmail.com', '90011-22334', 'Bengaluru'],
            ],
          },
        },
        {
          id: 124,
          title: 'Find orders where discount_inr is NULL OR',
          difficulty: 'Medium',
          statement:
            'Write a query to find orders where discount_inr is NULL OR equal to 0, demonstrating why you must check IS NULL alongside numeric checks.',
          answerSummary:
            'In SQL, discount_inr < 500 skips NULL rows! Explicitly checking IS NULL ensures un-discounted rows are not accidentally dropped.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT order_id, customer_id, order_date, status, discount_inr',
            'FROM orders',
            'WHERE discount_inr IS NULL OR discount_inr = 0',
            'ORDER BY order_id;',
          ],
          expected: {
            columns: ['order_id', 'customer_id', 'order_date', 'status', 'discount_inr'],
            rows: [
              [1002, 2, '2025-01-18', 'Delivered', null],
              [1005, 4, '2025-02-14', 'Cancelled', null],
              [1008, 3, '2025-03-04', 'Delivered', null],
              [1011, 1, '2025-03-27', 'Delivered', null],
              [1013, 6, '2025-04-09', 'Cancelled', null],
            ],
          },
        },
        {
          id: 125,
          title: 'Demonstrate how AVG(bonus_inr) differs from AVG(C...',
          difficulty: 'Medium',
          statement:
            'Write a query to demonstrate how AVG(bonus_inr) differs from AVG(COALESCE(bonus_inr, 0)) in employees (one of the trickiest interview questions on NULLs).',
          answerSummary:
            'AVG(bonus_inr) ignores the 4 NULL rows (dividing by 10), whereas AVG(COALESCE(bonus_inr, 0)) treats NULL as 0 INR and divides by all 14 employees!',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    ROUND(AVG(bonus_inr), 2) AS avg_over_recipients_only,',
            '    ROUND(AVG(COALESCE(bonus_inr, 0)), 2) AS avg_over_all_employees',
            'FROM employees;',
          ],
          expected: {
            columns: ['avg_over_recipients_only', 'avg_over_all_employees'],
            rows: [[12700, 9071.43]],
          },
        },
      ],
    },
    {
      id: 'sub-8-2',
      title: '8.2 COALESCE and Default Replacement',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Replacing NULLs cleanly in arithmetic calculations, reports, and multi-column fallbacks.',
      problems: [
        {
          id: 126,
          title: "Compute each employee's total monthly compensatio...",
          difficulty: 'Medium',
          statement:
            "Write a query to compute each employee's total monthly compensation (salary_inr + bonus_inr) safely using COALESCE so employees with NULL bonus still get a valid total.",
          answerSummary:
            'In SQL, 95000 + NULL evaluates to NULL! Wrapping bonus_inr in COALESCE(bonus_inr, 0) prevents losing the salary in total compensation.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    emp_id,',
            '    emp_name,',
            '    salary_inr,',
            '    COALESCE(bonus_inr, 0) AS clean_bonus_inr,',
            '    salary_inr + COALESCE(bonus_inr, 0) AS total_comp_inr',
            'FROM employees',
            'ORDER BY total_comp_inr DESC;',
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'salary_inr', 'clean_bonus_inr', 'total_comp_inr'],
            rows: [
              [101, 'Aarav Sharma', 180000, 25000, 205000],
              [105, 'Ananya Iyer', 135000, 20000, 155000],
              [102, 'Priya Nair', 120000, 15000, 135000],
              [103, 'John Miller', 120000, 12000, 132000],
              [109, 'Siddharth Joshi', 110000, 15000, 125000],
              [111, 'Kavya Reddy', 90000, 10000, 100000],
              [104, 'Rohan Verma', 95000, 0, 95000],
              [113, 'Lucas Silva', 85000, 7000, 92000],
              [106, 'Vikram Patel', 75000, 10000, 85000],
              [110, 'Sophia Kim', 80000, 5000, 85000],
              [107, 'Emma Watson', 75000, 8000, 83000],
              [108, 'Neha Kulkarni', 65000, 0, 65000],
              [112, 'Arjun Mehta', 60000, 0, 60000],
              [114, 'Pooja Singh', 55000, 0, 55000],
            ],
          },
        },
        {
          id: 127,
          title: 'Write a query on customers that replaces',
          difficulty: 'Medium',
          statement:
            "Write a query on customers that replaces missing emails with 'Not Provided' using COALESCE.",
          answerSummary: 'COALESCE returns the first non-NULL expression in its argument list.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    customer_id,',
            '    full_name,',
            "    COALESCE(email, 'Not Provided') AS contact_email,",
            '    city',
            'FROM customers',
            'ORDER BY customer_id;',
          ],
          expected: {
            columns: ['customer_id', 'full_name', 'contact_email', 'city'],
            rows: [
              [1, 'Rajesh Gupta', 'rajesh.gupta@gmail.com', 'Mumbai'],
              [2, 'Sneha Deshmukh', 'sneha.d@yahoo.in', 'Pune'],
              [3, 'David Brown', 'david.brown@outlook.com', 'Bengaluru'],
              [4, 'Meera Krishnan', 'Not Provided', 'Chennai'],
              [5, 'Karan Malhotra', 'karan.m@gmail.com', 'Delhi'],
              [6, 'Olivia Martin', 'olivia.martin@gmail.com', 'Mumbai'],
              [7, 'Amitabh Roy', 'amitabh.roy@rediffmail.com', 'Kolkata'],
              [8, 'Divya Menon', 'divya.menon@gmail.com', 'Bengaluru'],
              [9, 'Harsh Vardhan', 'Not Provided', 'Jaipur'],
              [10, 'Daniel Lee', 'daniel.lee@gmail.com', 'Hyderabad'],
            ],
          },
        },
        {
          id: 128,
          title: 'Write a query on raw_customer_leads using multi-a...',
          difficulty: 'Medium',
          statement:
            "Write a query on raw_customer_leads using multi-argument COALESCE(email, phone, 'No Contact') to show the best available contact method for each lead.",
          answerSummary:
            'Chaining multiple fallbacks inside COALESCE is an industry standard for selecting primary contact details.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    lead_id,',
            '    TRIM(lead_name) AS clean_name,',
            "    COALESCE(email, phone, 'No Contact') AS primary_contact",
            'FROM raw_customer_leads',
            'ORDER BY lead_id;',
          ],
          expected: {
            columns: ['lead_id', 'clean_name', 'primary_contact'],
            rows: [
              [1, 'Nikhil Kapoor', 'NIKHIL.K@GMAIL.COM'],
              [2, 'Nikhil Kapoor', 'nikhil.k@gmail.com'],
              [3, 'Sarah Thomas', 'sarah.t@outlook.com '],
              [4, 'Manish Tiwari', '99887-76655'],
              [5, 'Manish Tiwari', 'manish.tiwari@gmail.com'],
              [6, 'Ritika Jain', 'ritika.jain@yahoo.in'],
              [7, 'Alex Carter', 'alex.carter@gmail.com'],
              [8, 'Alex Carter', 'alex.carter@gmail.com'],
            ],
          },
        },
        {
          id: 129,
          title: 'Calculate net payable amount (gross_inr - COALESC...',
          difficulty: 'Medium',
          statement:
            "Write a query to calculate net payable amount (gross_inr - COALESCE(discount_inr, 0)) in INR for every 'Delivered' order.",
          answerSummary:
            'Without COALESCE, any delivered order with discount_inr = NULL would turn net_payable_inr into NULL!',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    o.order_id,',
            '    SUM(oi.quantity * oi.unit_price_inr) AS gross_inr,',
            '    COALESCE(o.discount_inr, 0) AS discount_inr,',
            '    SUM(oi.quantity * oi.unit_price_inr) - COALESCE(o.discount_inr, 0) AS net_payable_inr',
            'FROM orders AS o',
            'INNER JOIN order_items AS oi ON o.order_id = oi.order_id',
            "WHERE o.status = 'Delivered'",
            'GROUP BY o.order_id, o.discount_inr',
            'ORDER BY o.order_id;',
          ],
          expected: {
            columns: ['order_id', 'gross_inr', 'discount_inr', 'net_payable_inr'],
            rows: [
              [1001, 5097, 500, 4597],
              [1002, 2998, 0, 2998],
              [1003, 11597, 1000, 10597],
              [1004, 3098, 200, 2898],
              [1006, 6999, 300, 6699],
              [1007, 4498, 500, 3998],
              [1008, 6998, 0, 6998],
              [1010, 15998, 800, 15198],
              [1011, 1299, 0, 1299],
              [1012, 3798, 400, 3398],
              [1014, 3897, 150, 3747],
            ],
          },
        },
        {
          id: 130,
          title: 'Summarize raw_customer_leads by cleaned city, rep...',
          difficulty: 'Medium',
          statement:
            "Write a query to summarize raw_customer_leads by cleaned city, replacing NULL cities with 'Unknown' using COALESCE before grouping.",
          answerSummary:
            "Combining COALESCE and TRIM before GROUP BY ensures missing cities get labeled 'Unknown' cleanly.",
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            "    COALESCE(TRIM(city), 'Unknown') AS clean_city,",
            '    COUNT(*) AS lead_count',
            'FROM raw_customer_leads',
            "GROUP BY COALESCE(TRIM(city), 'Unknown')",
            'ORDER BY lead_count DESC;',
          ],
          expected: {
            columns: ['clean_city', 'lead_count'],
            rows: [
              ['Delhi', 2],
              ['mumbai', 1],
              ['Mumbai', 1],
              ['Unknown', 1],
              ['Pune', 1],
              ['bengaluru', 1],
              ['Bengaluru', 1],
            ],
          },
        },
      ],
    },
    {
      id: 'sub-8-3',
      title: '8.3 Duplicate Detection & Deduplication',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Finding duplicate records with GROUP BY + HAVING and keeping only the latest/earliest unique record via ROW_NUMBER().',
      problems: [
        {
          id: 131,
          title: 'Detect duplicate phone numbers in raw_customer_le...',
          difficulty: 'Medium',
          statement:
            'Write a query to detect duplicate phone numbers in raw_customer_leads and show how many times each duplicate phone appears.',
          answerSummary:
            'GROUP BY col HAVING COUNT(*) > 1 is the universal SQL interview pattern for detecting duplicates.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    phone,',
            '    COUNT(*) AS occurrence_count',
            'FROM raw_customer_leads',
            'WHERE phone IS NOT NULL',
            'GROUP BY phone',
            'HAVING COUNT(*) > 1;',
          ],
          expected: {
            columns: ['phone', 'occurrence_count'],
            rows: [
              ['98765-43210', 2],
              ['99887-76655', 2],
              ['90011-22334', 2],
            ],
          },
        },
        {
          id: 132,
          title: 'Detect case-insensitive duplicate emails in raw_c...',
          difficulty: 'Medium',
          statement:
            "Write a query to detect case-insensitive duplicate emails in raw_customer_leads (note that 'NIKHIL.K@GMAIL.COM' and 'nikhil.k@gmail.com' are the same email!).",
          answerSummary:
            'Normalization (LOWER(TRIM(email))) before grouping catches duplicates hidden by uppercase letters or trailing spaces.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    LOWER(TRIM(email)) AS normalized_email,',
            '    COUNT(*) AS duplicate_count',
            'FROM raw_customer_leads',
            'WHERE email IS NOT NULL',
            'GROUP BY LOWER(TRIM(email))',
            'HAVING COUNT(*) > 1;',
          ],
          expected: {
            columns: ['normalized_email', 'duplicate_count'],
            rows: [
              ['nikhil.k@gmail.com', 2],
              ['alex.carter@gmail.com', 2],
            ],
          },
        },
        {
          id: 133,
          title: 'Display duplicate lead rows from raw_customer_lea...',
          difficulty: 'Medium',
          statement:
            'Write a query to display ALL duplicate lead rows from raw_customer_leads (sharing the same phone) so a reviewer can inspect them side-by-side.',
          answerSummary:
            'GROUP BY collapses rows, so using it inside IN (...) lets you retrieve the full duplicate rows for manual review.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT lead_id, lead_name, email, phone, created_date',
            'FROM raw_customer_leads',
            'WHERE phone IN (',
            '    SELECT phone',
            '    FROM raw_customer_leads',
            '    WHERE phone IS NOT NULL',
            '    GROUP BY phone',
            '    HAVING COUNT(*) > 1',
            ')',
            'ORDER BY phone, created_date;',
          ],
          expected: {
            columns: ['lead_id', 'lead_name', 'email', 'phone', 'created_date'],
            rows: [
              [7, 'Alex Carter', 'alex.carter@gmail.com', '90011-22334', '2025-02-18'],
              [8, 'Alex Carter', 'alex.carter@gmail.com', '90011-22334', '2025-02-22'],
              [1, ' Nikhil Kapoor ', 'NIKHIL.K@GMAIL.COM', '98765-43210', '2025-01-05'],
              [2, 'Nikhil Kapoor', 'nikhil.k@gmail.com', '98765-43210', '2025-01-12'],
              [4, 'Manish Tiwari', null, '99887-76655', '2025-02-02'],
              [5, 'Manish Tiwari', 'manish.tiwari@gmail.com', '99887-76655', '2025-02-10'],
            ],
          },
        },
        {
          id: 134,
          title: 'Write a deduplication query using ROW_NUMBER() to',
          difficulty: 'Medium',
          statement:
            'Write a deduplication query using ROW_NUMBER() to keep only the MOST RECENT lead per normalized (TRIM(lead_name), phone) pair.',
          answerSummary:
            'Ordering by created_date DESC inside ROW_NUMBER() assigns rn = 1 to the latest record per person, keeping Ritika Jain (NULL phone) safe too.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'WITH ranked_leads AS (',
            '    SELECT',
            '        lead_id,',
            '        TRIM(lead_name) AS clean_name,',
            '        LOWER(TRIM(email)) AS clean_email,',
            '        phone,',
            '        created_date,',
            '        ROW_NUMBER() OVER (',
            '            PARTITION BY TRIM(lead_name), COALESCE(phone, CAST(lead_id AS VARCHAR(20)))',
            '            ORDER BY created_date DESC, lead_id DESC',
            '        ) AS rn',
            '    FROM raw_customer_leads',
            ')',
            'SELECT lead_id, clean_name, clean_email, phone, created_date',
            'FROM ranked_leads',
            'WHERE rn = 1',
            'ORDER BY lead_id;',
          ],
          expected: {
            columns: ['lead_id', 'clean_name', 'clean_email', 'phone', 'created_date'],
            rows: [
              [2, 'Nikhil Kapoor', 'nikhil.k@gmail.com', '98765-43210', '2025-01-12'],
              [3, 'Sarah Thomas', 'sarah.t@outlook.com', '91234 56789', '2025-01-20'],
              [5, 'Manish Tiwari', 'manish.tiwari@gmail.com', '99887-76655', '2025-02-10'],
              [6, 'Ritika Jain', 'ritika.jain@yahoo.in', null, '2025-02-14'],
              [8, 'Alex Carter', 'alex.carter@gmail.com', '90011-22334', '2025-02-22'],
            ],
          },
        },
        {
          id: 135,
          title: 'Write a DELETE query (with a subquery)',
          difficulty: 'Medium',
          statement:
            'Write a DELETE query (with a subquery) to remove older duplicate rows in raw_customer_leads that share the same non-null phone, keeping only the row with the largest lead_id.',
          answerSummary:
            "Wrapping the MAX(lead_id) subquery inside a derived table (AS keep_ids) works cleanly in both SQLite and MySQL (avoiding MySQL's same-table update error 1093).",
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'DELETE FROM raw_customer_leads',
            'WHERE phone IS NOT NULL',
            '  AND lead_id NOT IN (',
            '      SELECT MAX(lead_id)',
            '      FROM (',
            '          SELECT MAX(lead_id) AS lead_id',
            '          FROM raw_customer_leads',
            '          WHERE phone IS NOT NULL',
            '          GROUP BY phone',
            '      ) AS keep_ids',
            '  );',
          ],
          expected: {
            columns: ['lead_id', 'clean_name', 'phone', 'created_date'],
            rows: [
              [6, 'Ritika Jain', null, '2025-02-14'],
              [8, 'Alex Carter', '90011-22334', '2025-02-22'],
            ],
          },
        },
      ],
    },
    {
      id: 'sub-8-4',
      title: '8.4 Basic Transformation Queries',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Standardizing text with TRIM, LOWER, UPPER, REPLACE, and extracting email domains or date parts.',
      problems: [
        {
          id: 136,
          title: 'Write a transformation query on raw_customer_lead...',
          difficulty: 'Medium',
          statement:
            'Write a transformation query on raw_customer_leads to clean leading/trailing whitespace from lead_name and city, and convert email to lowercase.',
          answerSummary:
            'TRIM removes extra spaces around strings and LOWER standardizes email casing.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    lead_id,',
            '    TRIM(lead_name) AS clean_name,',
            '    LOWER(TRIM(email)) AS clean_email,',
            '    TRIM(city) AS clean_city',
            'FROM raw_customer_leads',
            'ORDER BY lead_id;',
          ],
          expected: {
            columns: ['lead_id', 'clean_name', 'clean_email', 'clean_city'],
            rows: [
              [1, 'Nikhil Kapoor', 'nikhil.k@gmail.com', 'mumbai'],
              [2, 'Nikhil Kapoor', 'nikhil.k@gmail.com', 'Mumbai'],
              [3, 'Sarah Thomas', 'sarah.t@outlook.com', null],
              [4, 'Manish Tiwari', null, 'Delhi'],
              [5, 'Manish Tiwari', 'manish.tiwari@gmail.com', 'Delhi'],
              [6, 'Ritika Jain', 'ritika.jain@yahoo.in', 'Pune'],
              [7, 'Alex Carter', 'alex.carter@gmail.com', 'bengaluru'],
              [8, 'Alex Carter', 'alex.carter@gmail.com', 'Bengaluru'],
            ],
          },
        },
        {
          id: 137,
          title: 'Standardize all phone numbers in raw_customer_lea...',
          difficulty: 'Medium',
          statement:
            'Write a query to standardize all phone numbers in raw_customer_leads into pure 10-digit strings by removing hyphens (-) and spaces ( ).',
          answerSummary: 'Nesting REPLACE() strips unwanted punctuation and spaces uniformly.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    lead_id,',
            '    TRIM(lead_name) AS clean_name,',
            '    phone AS raw_phone,',
            "    REPLACE(REPLACE(phone, '-', ''), ' ', '') AS clean_phone",
            'FROM raw_customer_leads',
            'WHERE phone IS NOT NULL',
            'ORDER BY lead_id;',
          ],
          expected: {
            columns: ['lead_id', 'clean_name', 'raw_phone', 'clean_phone'],
            rows: [
              [1, 'Nikhil Kapoor', '98765-43210', '9876543210'],
              [2, 'Nikhil Kapoor', '98765-43210', '9876543210'],
              [3, 'Sarah Thomas', '91234 56789', '9123456789'],
              [4, 'Manish Tiwari', '99887-76655', '9988776655'],
              [5, 'Manish Tiwari', '99887-76655', '9988776655'],
              [7, 'Alex Carter', '90011-22334', '9001122334'],
              [8, 'Alex Carter', '90011-22334', '9001122334'],
            ],
          },
        },
        {
          id: 138,
          title: 'Normalize city casing in raw_customer_leads into...',
          difficulty: 'Medium',
          statement:
            "Write a query to normalize city casing in raw_customer_leads into clean Title Case (e.g., 'mumbai' -> 'Mumbai', 'bengaluru' -> 'Bengaluru').",
          answerSummary:
            'Combining UPPER(SUBSTR(..., 1, 1)) with LOWER(SUBSTR(..., 2)) produces clean Title Case. (In MySQL, use CONCAT(...) instead of ||).',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    lead_id,',
            '    city AS raw_city,',
            '    CASE',
            "        WHEN city IS NULL THEN 'Unknown'",
            '        ELSE UPPER(SUBSTR(TRIM(city), 1, 1)) || LOWER(SUBSTR(TRIM(city), 2))',
            '    END AS standardized_city',
            'FROM raw_customer_leads',
            'ORDER BY lead_id;',
          ],
          expected: {
            columns: ['lead_id', 'raw_city', 'standardized_city'],
            rows: [
              [1, 'mumbai', 'Mumbai'],
              [2, 'Mumbai', 'Mumbai'],
              [3, null, 'Unknown'],
              [4, 'Delhi', 'Delhi'],
              [5, 'Delhi', 'Delhi'],
              [6, ' Pune ', 'Pune'],
              [7, 'bengaluru', 'Bengaluru'],
              [8, 'Bengaluru', 'Bengaluru'],
            ],
          },
        },
        {
          id: 139,
          title: 'Write a query on customers to extract',
          difficulty: 'Medium',
          statement:
            'Write a query on customers to extract the email domain (everything after @) and count how many customers use each email provider.',
          answerSummary:
            "INSTR(email, '@') finds the @ position, and SUBSTR extracts the domain after it (in PostgreSQL use SPLIT_PART(email, '@', 2)).",
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            "    SUBSTR(email, INSTR(email, '@') + 1) AS email_domain,",
            '    COUNT(*) AS customer_count',
            'FROM customers',
            'WHERE email IS NOT NULL',
            "GROUP BY SUBSTR(email, INSTR(email, '@') + 1)",
            'ORDER BY customer_count DESC;',
          ],
          expected: {
            columns: ['email_domain', 'customer_count'],
            rows: [
              ['gmail.com', 5],
              ['yahoo.in', 1],
              ['outlook.com', 1],
              ['rediffmail.com', 1],
            ],
          },
        },
        {
          id: 140,
          title: 'Write a clean-view transformation query on employees',
          difficulty: 'Medium',
          statement:
            "Write a clean-view transformation query on employees that formats each employee's hire year (SUBSTR(hire_date, 1, 4)), uppercase role, and INR-formatted total compensation.",
          answerSummary:
            'Standardizing text case, extracting date components, and computing NULL-safe numeric totals are everyday analytics-engineering tasks.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    emp_id,',
            '    TRIM(emp_name) AS emp_name,',
            '    UPPER(role) AS role_upper,',
            '    SUBSTR(hire_date, 1, 4) AS hire_year,',
            '    salary_inr + COALESCE(bonus_inr, 0) AS total_monthly_inr',
            'FROM employees',
            'ORDER BY hire_year, emp_id;',
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'role_upper', 'hire_year', 'total_monthly_inr'],
            rows: [
              [101, 'Aarav Sharma', 'ENGINEERING HEAD', '2021', 205000],
              [105, 'Ananya Iyer', 'SALES MANAGER', '2021', 155000],
              [102, 'Priya Nair', 'SENIOR DEVELOPER', '2022', 135000],
              [103, 'John Miller', 'SENIOR DEVELOPER', '2022', 132000],
              [109, 'Siddharth Joshi', 'MARKETING LEAD', '2022', 125000],
              [111, 'Kavya Reddy', 'HR MANAGER', '2022', 100000],
              [104, 'Rohan Verma', 'BACKEND DEVELOPER', '2023', 95000],
              [106, 'Vikram Patel', 'SALES EXECUTIVE', '2023', 85000],
              [107, 'Emma Watson', 'SALES EXECUTIVE', '2023', 83000],
              [110, 'Sophia Kim', 'CONTENT STRATEGIST', '2023', 85000],
              [113, 'Lucas Silva', 'QA ENGINEER', '2023', 92000],
              [108, 'Neha Kulkarni', 'SALES EXECUTIVE', '2024', 65000],
              [112, 'Arjun Mehta', 'RECRUITER', '2024', 60000],
              [114, 'Pooja Singh', 'FREELANCE ANALYST', '2024', 55000],
            ],
          },
        },
      ],
    },
  ],
};
