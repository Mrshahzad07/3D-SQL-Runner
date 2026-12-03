import { BHARAT_STORE_TABLES_MAP } from '../data/bharatStore';
import type { SqlModule } from '../types/problem';

export const MODULE_1: SqlModule = {
  id: 'module-1',
  title: 'Module 1: Relational Database Foundations',
  description:
    'Tables, rows, columns, primary keys, foreign keys, and complete CRUD + TRUNCATE table lifecycle operations. Practice creating tables, inserting rows, updating records, deleting rows, and truncating tables step by step.',
  subtopics: [
    {
      id: 'sub-1-1',
      title: '1.1 Tables, Rows, and Columns',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Creating structured tables, selecting specific columns, counting records (rows), and inserting new records.',
      problems: [
        {
          id: 1,
          title: 'Create the departments table with columns for',
          difficulty: 'Easy',
          statement:
            'Write a SQL command to create the departments table with columns for department ID, department name, office location, and budget in INR.',
          answerSummary:
            'CREATE TABLE defines the table structure: each column gets a name, a data type (INT, VARCHAR, DECIMAL), and rules (NOT NULL, UNIQUE, PRIMARY KEY).',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'CREATE TABLE departments (',
            '    dept_id INT PRIMARY KEY,',
            '    dept_name VARCHAR(50) NOT NULL UNIQUE,',
            '    location VARCHAR(50) NOT NULL,',
            '    budget_inr DECIMAL(12, 2) NOT NULL',
            ');',
          ],
          expected: {
            columns: ['dept_id', 'dept_name', 'location', 'budget_inr'],
            rows: [],
          },
        },
        {
          id: 2,
          title: 'Inspect all columns and rows of the',
          difficulty: 'Easy',
          statement:
            'Write a query to inspect all columns and rows of the departments table to verify what departments exist in the company.',
          answerSummary:
            'SELECT * retrieves every column and every row from the table. In interviews, note that SELECT * is great for quick table inspection, while production queries prefer explicit column names.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: ['SELECT * FROM departments;'],
          expected: {
            columns: ['dept_id', 'dept_name', 'location', 'budget_inr'],
            rows: [
              [10, 'Engineering', 'Bengaluru', 4500000],
              [20, 'Sales', 'Mumbai', 3000000],
              [30, 'Marketing', 'Delhi', 1800000],
              [40, 'HR', 'Pune', 1200000],
              [50, 'Operations', 'Hyderabad', 2000000],
            ],
          },
        },
        {
          id: 3,
          title: 'Display only the employee name, job role,',
          difficulty: 'Easy',
          statement:
            'Write a query to display only the employee name, job role, and monthly salary in INR from the employees table (selecting specific columns instead of all columns).',
          answerSummary:
            'Listing only required columns avoids unnecessary data transfer and makes reports clean and readable.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: ['SELECT emp_name, role, salary_inr', 'FROM employees;'],
          expected: {
            columns: ['emp_name', 'role', 'salary_inr'],
            rows: [
              ['Aarav Sharma', 'Engineering Head', 180000],
              ['Priya Nair', 'Senior Developer', 120000],
              ['John Miller', 'Senior Developer', 120000],
              ['Rohan Verma', 'Backend Developer', 95000],
              ['Ananya Iyer', 'Sales Manager', 135000],
              ['Vikram Patel', 'Sales Executive', 75000],
              ['Emma Watson', 'Sales Executive', 75000],
              ['Neha Kulkarni', 'Sales Executive', 65000],
              ['Siddharth Joshi', 'Marketing Lead', 110000],
              ['Sophia Kim', 'Content Strategist', 80000],
              ['Kavya Reddy', 'HR Manager', 90000],
              ['Arjun Mehta', 'Recruiter', 60000],
              ['Lucas Silva', 'QA Engineer', 85000],
              ['Pooja Singh', 'Freelance Analyst', 55000],
            ],
          },
        },
        {
          id: 4,
          title: 'Find total number of rows (records) stored',
          difficulty: 'Easy',
          statement:
            'Write a query to find the total number of rows (records) stored in the customers table.',
          answerSummary:
            'COUNT(*) counts every row in a table, including rows that have NULL values in some columns.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: ['SELECT COUNT(*) AS total_customers', 'FROM customers;'],
          expected: { columns: ['total_customers'], rows: [[10]] },
        },
        {
          id: 5,
          title: 'Insert a new product row into the',
          difficulty: 'Easy',
          statement:
            "Write a SQL query to insert a new product row into the products table: Product ID 211, 'Webcam HD', category 'Electronics', price 2499.00 INR, and stock quantity 35.",
          answerSummary:
            'INSERT INTO adds a new row by matching each listed column name to its value in the VALUES clause.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'INSERT INTO products (product_id, product_name, category, price_inr, stock_qty)',
            "VALUES (211, 'Webcam HD', 'Electronics', 2499.00, 35);",
          ],
          expected: {
            columns: ['product_id', 'product_name', 'category', 'price_inr', 'stock_qty'],
            rows: [
              [201, 'Wireless Mouse', 'Electronics', 799, 120],
              [202, 'Mechanical Keyboard', 'Electronics', 3499, 45],
              [203, 'Laptop Stand', 'Accessories', 1299, 80],
              [204, 'USB-C Hub', 'Accessories', 1899, 60],
              [205, 'Noise Cancelling Headphones', 'Electronics', 6999, 25],
              [206, 'Cotton Kurta', 'Apparel', 1499, 90],
              [207, 'Running Shoes', 'Footwear', 2999, 50],
              [208, 'Office Chair', 'Furniture', 8999, 15],
              [209, 'Desk Lamp', 'Furniture', 1199, 40],
              [210, 'Leather Wallet', 'Accessories', 999, 70],
              [211, 'Webcam HD', 'Electronics', 2499, 35],
            ],
          },
        },
      ],
    },
    {
      id: 'sub-1-2',
      title: '1.2 Primary Keys',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Defining unique row identifiers, understanding uniqueness vs NULL rules, and checking duplicate key violations.',
      problems: [
        {
          id: 6,
          title: 'Create the products table where product_id acts',
          difficulty: 'Easy',
          statement:
            'Write a SQL command to create the products table where product_id acts as the Primary Key so no two products can share the same ID.',
          answerSummary:
            'A PRIMARY KEY enforces two rules automatically: every value must be UNIQUE and no value can be NULL.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'CREATE TABLE products (',
            '    product_id INT PRIMARY KEY,',
            '    product_name VARCHAR(100) NOT NULL,',
            '    category VARCHAR(50) NOT NULL,',
            '    price_inr DECIMAL(10, 2) NOT NULL,',
            '    stock_qty INT NOT NULL',
            ');',
          ],
          expected: {
            columns: ['product_id', 'product_name', 'category', 'price_inr', 'stock_qty'],
            rows: [],
          },
        },
        {
          id: 7,
          title: 'Look up a single specific customer record',
          difficulty: 'Easy',
          statement:
            'Write a query to look up a single specific customer record using their Primary Key (customer_id = 5).',
          answerSummary:
            'Searching by a Primary Key is the fastest and most accurate way to fetch a single unique row without ambiguity.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT customer_id, full_name, email, city, segment',
            'FROM customers',
            'WHERE customer_id = 5;',
          ],
          expected: {
            columns: ['customer_id', 'full_name', 'email', 'city', 'segment'],
            rows: [[5, 'Karan Malhotra', 'karan.m@gmail.com', 'Delhi', 'Premium']],
          },
        },
        {
          id: 8,
          title: 'An interviewer asks how you verify that',
          difficulty: 'Easy',
          statement:
            'An interviewer asks how you verify that emp_id in the employees table truly has no duplicates and no NULL values. Write a single validation query to check both.',
          answerSummary:
            'If total_rows = non_null_ids = unique_ids, the column satisfies both Primary Key rules (no NULLs and no duplicates).',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT',
            '    COUNT(*) AS total_rows,',
            '    COUNT(emp_id) AS non_null_ids,',
            '    COUNT(DISTINCT emp_id) AS unique_ids',
            'FROM employees;',
          ],
          expected: { columns: ['total_rows', 'non_null_ids', 'unique_ids'], rows: [[14, 14, 14]] },
        },
        {
          id: 9,
          title: 'Find if any order ID appears more',
          difficulty: 'Easy',
          statement:
            'Write a query to find if any order ID appears more than once in the orders table (a standard interview check for Primary Key integrity).',
          answerSummary:
            'When order_id is a valid Primary Key, this query returns 0 rows. Interviewers use this pattern to audit staging tables before loading.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT order_id, COUNT(*) AS id_count',
            'FROM orders',
            'GROUP BY order_id',
            'HAVING COUNT(*) > 1;',
          ],
          expected: { columns: ['order_id', 'id_count'], rows: [] },
        },
        {
          id: 10,
          title: 'Create a composite Primary Key table product_supp...',
          difficulty: 'Easy',
          statement:
            'Write a SQL command to create a composite Primary Key table product_suppliers (mapping product_id and supplier_id together) so the same supplier cannot be mapped twice to the same product.',
          answerSummary:
            'A composite Primary Key combines two or more columns. Individual columns can repeat, but the pair (product_id, supplier_id) must be unique.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'CREATE TABLE product_suppliers (',
            '    product_id INT NOT NULL,',
            '    supplier_id INT NOT NULL,',
            '    supply_cost_inr DECIMAL(10, 2) NOT NULL,',
            '    PRIMARY KEY (product_id, supplier_id)',
            ');',
          ],
          expected: {
            columns: ['product_id', 'supplier_id', 'supply_cost_inr'],
            rows: [],
          },
        },
      ],
    },
    {
      id: 'sub-1-3',
      title: '1.3 Relationships (Foreign Keys & Cardinality)',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Connecting tables with Foreign Keys, modeling One-to-Many (Customers -> Orders) and Many-to-Many (Orders <-> Products via Order Items) relationships.',
      problems: [
        {
          id: 11,
          title: 'Create the orders table with a Foreign',
          difficulty: 'Easy',
          statement:
            'Write a SQL command to create the orders table with a Foreign Key referencing customers(customer_id) to represent a One-to-Many relationship (one customer can place many orders).',
          answerSummary:
            'The FOREIGN KEY ensures every customer_id in orders must already exist in customers, preventing orphan orders.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'CREATE TABLE orders (',
            '    order_id INT PRIMARY KEY,',
            '    customer_id INT NOT NULL,',
            '    order_date DATE NOT NULL,',
            '    status VARCHAR(20) NOT NULL,',
            '    discount_inr DECIMAL(10, 2),',
            '    payment_mode VARCHAR(30) NOT NULL,',
            '    FOREIGN KEY (customer_id) REFERENCES customers(customer_id)',
            ');',
          ],
          expected: {
            columns: [
              'order_id',
              'customer_id',
              'order_date',
              'status',
              'discount_inr',
              'payment_mode',
            ],
            rows: [],
          },
        },
        {
          id: 12,
          title: 'Show how many orders each customer ID',
          difficulty: 'Easy',
          statement:
            'Write a query to show how many orders each customer ID has placed (demonstrating the One-to-Many relationship between customers and orders).',
          answerSummary:
            'One customer_id (e.g., customer 1) appears multiple times in orders, which directly illustrates a One-to-Many relationship.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT customer_id, COUNT(order_id) AS order_count',
            'FROM orders',
            'GROUP BY customer_id',
            'ORDER BY order_count DESC, customer_id ASC;',
          ],
          expected: {
            columns: ['customer_id', 'order_count'],
            rows: [
              [1, 3],
              [2, 2],
              [3, 2],
              [5, 2],
              [6, 2],
              [4, 1],
              [7, 1],
              [8, 1],
            ],
          },
        },
        {
          id: 13,
          title: 'Create the junction table order_items that resolves',
          difficulty: 'Easy',
          statement:
            'Write a SQL command to create the junction table order_items that resolves the Many-to-Many relationship between orders and products.',
          answerSummary:
            'One order can contain many products, and one product can appear in many orders. A junction (bridge) table splits a Many-to-Many relationship into two One-to-Many relationships.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'CREATE TABLE order_items (',
            '    item_id INT PRIMARY KEY,',
            '    order_id INT NOT NULL,',
            '    product_id INT NOT NULL,',
            '    quantity INT NOT NULL,',
            '    unit_price_inr DECIMAL(10, 2) NOT NULL,',
            '    FOREIGN KEY (order_id) REFERENCES orders(order_id),',
            '    FOREIGN KEY (product_id) REFERENCES products(product_id)',
            ');',
          ],
          expected: {
            columns: ['item_id', 'order_id', 'product_id', 'quantity', 'unit_price_inr'],
            rows: [],
          },
        },
        {
          id: 14,
          title: 'Verify referential integrity in employees: find any',
          difficulty: 'Easy',
          statement:
            'Write a query to verify referential integrity in employees: find any employees whose dept_id is NULL or does not match a valid department in departments.',
          answerSummary:
            'A Foreign Key allows NULL unless marked NOT NULL. Checking for NULL or unmatched keys helps spot unassigned employees or broken links.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT emp_id, emp_name, dept_id, role',
            'FROM employees',
            'WHERE dept_id IS NULL',
            '   OR dept_id NOT IN (SELECT dept_id FROM departments);',
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'dept_id', 'role'],
            rows: [[114, 'Pooja Singh', null, 'Freelance Analyst']],
          },
        },
        {
          id: 15,
          title: 'Inspect the self-referencing relationship in empl...',
          difficulty: 'Easy',
          statement:
            'Write a query to inspect the self-referencing relationship in employees by listing employees who have a manager_id along with their manager_id.',
          answerSummary:
            'A self-referencing Foreign Key (manager_id pointing to employees.emp_id) models organizational hierarchies inside a single table.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT emp_id, emp_name, role, manager_id',
            'FROM employees',
            'WHERE manager_id IS NOT NULL',
            'ORDER BY emp_id;',
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'role', 'manager_id'],
            rows: [
              [102, 'Priya Nair', 'Senior Developer', 101],
              [103, 'John Miller', 'Senior Developer', 101],
              [104, 'Rohan Verma', 'Backend Developer', 102],
              [106, 'Vikram Patel', 'Sales Executive', 105],
              [107, 'Emma Watson', 'Sales Executive', 105],
              [108, 'Neha Kulkarni', 'Sales Executive', 105],
              [110, 'Sophia Kim', 'Content Strategist', 109],
              [112, 'Arjun Mehta', 'Recruiter', 111],
              [113, 'Lucas Silva', 'QA Engineer', 102],
            ],
          },
        },
      ],
    },
    {
      id: 'sub-1-4',
      title: '1.4 Basic Database Terminology (Constraints, Data Types, NULL)',
      sourceFile: 'SQL_Interview_Master_Guide_Complete.pdf',
      interviewNotes:
        'Understanding UNIQUE, NOT NULL, CHECK, DEFAULT constraints, schema design, and how SQL treats NULL values.',
      problems: [
        {
          id: 16,
          title: 'Create a customer_wallets table that uses NOT',
          difficulty: 'Easy',
          statement:
            'Write a SQL command to create a customer_wallets table that uses NOT NULL, UNIQUE, CHECK (balance >= 0), and DEFAULT constraints.',
          answerSummary:
            'Constraints guard data quality at the database level: UNIQUE prevents duplicate wallets per customer, CHECK blocks negative balances, and DEFAULT supplies automatic values.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'CREATE TABLE customer_wallets (',
            '    wallet_id INT PRIMARY KEY,',
            '    customer_id INT NOT NULL UNIQUE,',
            '    balance_inr DECIMAL(10, 2) NOT NULL DEFAULT 0.00 CHECK (balance_inr >= 0),',
            "    currency VARCHAR(10) NOT NULL DEFAULT 'INR'",
            ');',
          ],
          expected: {
            columns: ['wallet_id', 'customer_id', 'balance_inr', 'currency'],
            rows: [],
          },
        },
        {
          id: 17,
          title: 'Update the monthly salary of employee emp_id',
          difficulty: 'Easy',
          statement:
            'Write a query to update the monthly salary of employee emp_id = 112 (Arjun Mehta) from 60,000 INR to 65,000 INR (demonstrating DML UPDATE).',
          answerSummary:
            'Always include a WHERE clause with UPDATE; omitting WHERE updates every single row in the table.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: ['UPDATE employees', 'SET salary_inr = 65000.00', 'WHERE emp_id = 112;'],
          expected: {
            columns: ['emp_id', 'emp_name', 'role', 'salary_inr'],
            rows: [[112, 'Arjun Mehta', 'Recruiter', 65000]],
          },
        },
        {
          id: 18,
          title: 'List distinct customer segments and distinct cities',
          difficulty: 'Easy',
          statement:
            'Write a query to list all distinct customer segments and distinct cities present in the customers table (understanding unique domain values).',
          answerSummary:
            'DISTINCT removes duplicate values from the result set so you can quickly see every unique category in a column.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: ['SELECT DISTINCT segment', 'FROM customers', 'ORDER BY segment;'],
          expected: { columns: ['segment'], rows: [['Corporate'], ['Premium'], ['Regular']] },
        },
        {
          id: 19,
          title: "Show why NULL means 'unknown/missing' rather than",
          difficulty: 'Easy',
          statement:
            "Write a query to show why NULL means 'unknown/missing' rather than zero by displaying employees whose bonus_inr is NULL.",
          answerSummary:
            'In SQL, bonus_inr = NULL always evaluates to UNKNOWN and returns 0 rows. You must always use IS NULL or IS NOT NULL.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'SELECT emp_id, emp_name, salary_inr, bonus_inr',
            'FROM employees',
            'WHERE bonus_inr IS NULL;',
          ],
          expected: {
            columns: ['emp_id', 'emp_name', 'salary_inr', 'bonus_inr'],
            rows: [
              [104, 'Rohan Verma', 95000, null],
              [108, 'Neha Kulkarni', 65000, null],
              [112, 'Arjun Mehta', 60000, null],
              [114, 'Pooja Singh', 55000, null],
            ],
          },
        },
        {
          id: 20,
          title: 'Delete a cancelled test order (order_id =',
          difficulty: 'Easy',
          statement:
            'Write a query to delete a cancelled test order (order_id = 1013) and its child rows from order_items first to respect Foreign Key order (demonstrating DML DELETE).',
          answerSummary:
            'Because order_items references orders, you must delete the child rows in order_items before deleting the parent row in orders.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'DELETE FROM order_items WHERE order_id = 1013;',
            'DELETE FROM orders WHERE order_id = 1013;',
          ],
          expected: {
            columns: ['order_id', 'status'],
            rows: [
              [1011, 'Delivered'],
              [1012, 'Delivered'],
              [1014, 'Delivered'],
            ],
          },
        },
      ],
    },
    {
      id: 'sub-1-5',
      title: '1.5 CRUD Operations & Table Lifecycle (CREATE, UPDATE, DELETE, TRUNCATE)',
      sourceFile: 'CRUD & DDL Lifecycle Pack',
      interviewNotes:
        'Hands-on CRUD and DDL lifecycle: creating a new table schema, inserting multiple rows, updating existing cells with WHERE, deleting targeted rows, and truncating all data while preserving schema.',
      problems: [
        {
          id: 141,
          title: 'Create a new promotions table with constraints',
          difficulty: 'Easy',
          statement:
            'Write a SQL DDL command to create a new promotions table (promo_id INT PRIMARY KEY, promo_code VARCHAR(30) NOT NULL UNIQUE, discount_pct INT NOT NULL, active_flag VARCHAR(10) NOT NULL, expiry_date DATE NOT NULL).',
          answerSummary:
            'CREATE TABLE allocates the table schema first (columns, data types, PRIMARY KEY, UNIQUE, NOT NULL) with 0 initial rows until INSERT adds data.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'CREATE TABLE promotions (',
            '    promo_id INT PRIMARY KEY,',
            '    promo_code VARCHAR(30) NOT NULL UNIQUE,',
            '    discount_pct INT NOT NULL,',
            '    active_flag VARCHAR(10) NOT NULL,',
            '    expiry_date DATE NOT NULL',
            ');',
          ],
          expected: {
            columns: ['promo_id', 'promo_code', 'discount_pct', 'active_flag', 'expiry_date'],
            rows: [],
          },
        },
        {
          id: 142,
          title: 'CRUD Insert: add 2 new products in one query',
          difficulty: 'Easy',
          statement:
            "Perform CRUD Create (INSERT): insert 2 new catalog items into products — Product 211 ('Webcam HD', 'Electronics', 2499.00, 35) and Product 212 ('Laptop Sleeve', 'Accessories', 799.00, 50).",
          answerSummary:
            'Multi-row INSERT INTO ... VALUES (...), (...) appends multiple new records to the table in a single atomic statement.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'INSERT INTO products (product_id, product_name, category, price_inr, stock_qty)',
            'VALUES',
            "    (211, 'Webcam HD', 'Electronics', 2499.00, 35),",
            "    (212, 'Laptop Sleeve', 'Accessories', 799.00, 50);",
          ],
          expected: {
            columns: ['product_id', 'product_name', 'category', 'price_inr', 'stock_qty'],
            rows: [
              [201, 'Wireless Mouse', 'Electronics', 799, 120],
              [202, 'Mechanical Keyboard', 'Electronics', 3499, 45],
              [203, 'Laptop Stand', 'Accessories', 1299, 80],
              [204, 'USB-C Hub', 'Accessories', 1899, 60],
              [205, 'Noise Cancelling Headphones', 'Electronics', 6999, 25],
              [206, 'Cotton Kurta', 'Apparel', 1499, 90],
              [207, 'Running Shoes', 'Footwear', 2999, 50],
              [208, 'Office Chair', 'Furniture', 8999, 15],
              [209, 'Desk Lamp', 'Furniture', 1199, 40],
              [210, 'Leather Wallet', 'Accessories', 999, 70],
              [211, 'Webcam HD', 'Electronics', 2499, 35],
              [212, 'Laptop Sleeve', 'Accessories', 799, 50],
            ],
          },
        },
        {
          id: 143,
          title: 'CRUD Update: revise price & stock for product 201',
          difficulty: 'Easy',
          statement:
            'Perform CRUD Update: update Wireless Mouse (product_id = 201) in products to set price_inr = 899.00 and stock_qty = 150.',
          answerSummary:
            'UPDATE ... SET modifies only the listed columns on rows matched by WHERE. Omitting WHERE would accidentally overwrite every product!',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: [
            'UPDATE products',
            'SET price_inr = 899.00, stock_qty = 150',
            'WHERE product_id = 201;',
          ],
          expected: {
            columns: ['product_id', 'product_name', 'price_inr', 'stock_qty'],
            rows: [[201, 'Wireless Mouse', 899, 150]],
          },
        },
        {
          id: 144,
          title: 'CRUD Delete: remove all Cancelled orders',
          difficulty: 'Easy',
          statement:
            "Perform CRUD Delete: remove all orders with status = 'Cancelled' from orders and verify the surviving order_id and status values.",
          answerSummary:
            "DELETE FROM ... WHERE removes only the rows matching the predicate (order_id 1005 and 1013) while keeping all 'Delivered' and 'Shipped' rows intact.",
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: ['DELETE FROM orders', "WHERE status = 'Cancelled';"],
          expected: {
            columns: ['order_id', 'status'],
            rows: [
              [1001, 'Delivered'],
              [1002, 'Delivered'],
              [1003, 'Delivered'],
              [1004, 'Delivered'],
              [1006, 'Delivered'],
              [1007, 'Delivered'],
              [1008, 'Delivered'],
              [1009, 'Shipped'],
              [1010, 'Delivered'],
              [1011, 'Delivered'],
              [1012, 'Delivered'],
              [1014, 'Delivered'],
            ],
          },
        },
        {
          id: 145,
          title: 'Truncate table: empty raw_customer_leads',
          difficulty: 'Easy',
          statement:
            'Perform Table Truncate: wipe all 8 staging rows from raw_customer_leads in one fast operation while keeping its table schema and columns intact.',
          answerSummary:
            'TRUNCATE TABLE rapidly deallocates all data pages (leaving 0 rows) without deleting the table structure itself, unlike DROP TABLE.',
          tables: BHARAT_STORE_TABLES_MAP,
          queryLines: ['TRUNCATE TABLE raw_customer_leads;'],
          expected: {
            columns: ['lead_id', 'lead_name', 'email', 'phone', 'city', 'created_date'],
            rows: [],
          },
        },
      ],
    },
  ],
};
