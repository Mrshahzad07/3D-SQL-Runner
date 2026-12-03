import type { TableData } from '../types/problem';

export interface ColumnSchemaMeta {
  name: string;
  sqlType: string;
  nullable: boolean;
  isPrimaryKey?: boolean;
  foreignKey?: {
    table: string;
    column: string;
  };
}

export interface RichTableDefinition {
  name: string;
  description: string;
  columnsMeta: ColumnSchemaMeta[];
  data: TableData;
}

export const BHARAT_STORE_NAME = 'bharat_store';

export const BHARAT_STORE_TABLES: RichTableDefinition[] = [
  {
    name: 'departments',
    description: 'Company departments, office locations, and annual departmental budgets in INR.',
    columnsMeta: [
      { name: 'dept_id', sqlType: 'INT', nullable: false, isPrimaryKey: true },
      { name: 'dept_name', sqlType: 'VARCHAR(50)', nullable: false },
      { name: 'location', sqlType: 'VARCHAR(50)', nullable: false },
      { name: 'budget_inr', sqlType: 'DECIMAL(12,2)', nullable: false },
    ],
    data: {
      columns: ['dept_id', 'dept_name', 'location', 'budget_inr'],
      rows: [
        [10, 'Engineering', 'Bengaluru', 4500000.0],
        [20, 'Sales', 'Mumbai', 3000000.0],
        [30, 'Marketing', 'Delhi', 1800000.0],
        [40, 'HR', 'Pune', 1200000.0],
        [50, 'Operations', 'Hyderabad', 2000000.0],
      ],
    },
  },
  {
    name: 'employees',
    description:
      '14 Indian and international staff records with salaries, bonuses, hire dates, and self-referencing manager IDs.',
    columnsMeta: [
      { name: 'emp_id', sqlType: 'INT', nullable: false, isPrimaryKey: true },
      { name: 'emp_name', sqlType: 'VARCHAR(80)', nullable: false },
      {
        name: 'dept_id',
        sqlType: 'INT',
        nullable: true,
        foreignKey: { table: 'departments', column: 'dept_id' },
      },
      { name: 'role', sqlType: 'VARCHAR(60)', nullable: false },
      { name: 'salary_inr', sqlType: 'DECIMAL(10,2)', nullable: false },
      { name: 'bonus_inr', sqlType: 'DECIMAL(10,2)', nullable: true },
      { name: 'hire_date', sqlType: 'DATE', nullable: false },
      {
        name: 'manager_id',
        sqlType: 'INT',
        nullable: true,
        foreignKey: { table: 'employees', column: 'emp_id' },
      },
      { name: 'city', sqlType: 'VARCHAR(50)', nullable: false },
    ],
    data: {
      columns: [
        'emp_id',
        'emp_name',
        'dept_id',
        'role',
        'salary_inr',
        'bonus_inr',
        'hire_date',
        'manager_id',
        'city',
      ],
      rows: [
        [
          101,
          'Aarav Sharma',
          10,
          'Engineering Head',
          180000.0,
          25000.0,
          '2021-03-15',
          null,
          'Bengaluru',
        ],
        [
          102,
          'Priya Nair',
          10,
          'Senior Developer',
          120000.0,
          15000.0,
          '2022-06-10',
          101,
          'Bengaluru',
        ],
        [
          103,
          'John Miller',
          10,
          'Senior Developer',
          120000.0,
          12000.0,
          '2022-09-01',
          101,
          'Bengaluru',
        ],
        [
          104,
          'Rohan Verma',
          10,
          'Backend Developer',
          95000.0,
          null,
          '2023-02-20',
          102,
          'Bengaluru',
        ],
        [105, 'Ananya Iyer', 20, 'Sales Manager', 135000.0, 20000.0, '2021-08-05', null, 'Mumbai'],
        [106, 'Vikram Patel', 20, 'Sales Executive', 75000.0, 10000.0, '2023-05-12', 105, 'Mumbai'],
        [107, 'Emma Watson', 20, 'Sales Executive', 75000.0, 8000.0, '2023-07-18', 105, 'Mumbai'],
        [108, 'Neha Kulkarni', 20, 'Sales Executive', 65000.0, null, '2024-01-10', 105, 'Pune'],
        [
          109,
          'Siddharth Joshi',
          30,
          'Marketing Lead',
          110000.0,
          15000.0,
          '2022-01-25',
          null,
          'Delhi',
        ],
        [110, 'Sophia Kim', 30, 'Content Strategist', 80000.0, 5000.0, '2023-11-03', 109, 'Delhi'],
        [111, 'Kavya Reddy', 40, 'HR Manager', 90000.0, 10000.0, '2022-04-14', null, 'Pune'],
        [112, 'Arjun Mehta', 40, 'Recruiter', 60000.0, null, '2024-03-01', 111, 'Pune'],
        [113, 'Lucas Silva', 10, 'QA Engineer', 85000.0, 7000.0, '2023-08-22', 102, 'Hyderabad'],
        [
          114,
          'Pooja Singh',
          null,
          'Freelance Analyst',
          55000.0,
          null,
          '2024-06-01',
          null,
          'Jaipur',
        ],
      ],
    },
  },
  {
    name: 'customers',
    description:
      '10 registered store customers with contact details, cities, signup dates, and tiers.',
    columnsMeta: [
      { name: 'customer_id', sqlType: 'INT', nullable: false, isPrimaryKey: true },
      { name: 'full_name', sqlType: 'VARCHAR(80)', nullable: false },
      { name: 'email', sqlType: 'VARCHAR(100)', nullable: true },
      { name: 'city', sqlType: 'VARCHAR(50)', nullable: false },
      { name: 'signup_date', sqlType: 'DATE', nullable: false },
      { name: 'segment', sqlType: 'VARCHAR(20)', nullable: false },
    ],
    data: {
      columns: ['customer_id', 'full_name', 'email', 'city', 'signup_date', 'segment'],
      rows: [
        [1, 'Rajesh Gupta', 'rajesh.gupta@gmail.com', 'Mumbai', '2024-01-10', 'Premium'],
        [2, 'Sneha Deshmukh', 'sneha.d@yahoo.in', 'Pune', '2024-02-14', 'Regular'],
        [3, 'David Brown', 'david.brown@outlook.com', 'Bengaluru', '2024-03-05', 'Corporate'],
        [4, 'Meera Krishnan', null, 'Chennai', '2024-04-12', 'Regular'],
        [5, 'Karan Malhotra', 'karan.m@gmail.com', 'Delhi', '2024-05-20', 'Premium'],
        [6, 'Olivia Martin', 'olivia.martin@gmail.com', 'Mumbai', '2024-06-15', 'Premium'],
        [7, 'Amitabh Roy', 'amitabh.roy@rediffmail.com', 'Kolkata', '2024-07-08', 'Regular'],
        [8, 'Divya Menon', 'divya.menon@gmail.com', 'Bengaluru', '2024-08-19', 'Corporate'],
        [9, 'Harsh Vardhan', null, 'Jaipur', '2024-09-25', 'Regular'],
        [10, 'Daniel Lee', 'daniel.lee@gmail.com', 'Hyderabad', '2024-10-11', 'Regular'],
      ],
    },
  },
  {
    name: 'products',
    description:
      '10 store products across Electronics, Accessories, Apparel, Footwear, and Furniture.',
    columnsMeta: [
      { name: 'product_id', sqlType: 'INT', nullable: false, isPrimaryKey: true },
      { name: 'product_name', sqlType: 'VARCHAR(100)', nullable: false },
      { name: 'category', sqlType: 'VARCHAR(50)', nullable: false },
      { name: 'price_inr', sqlType: 'DECIMAL(10,2)', nullable: false },
      { name: 'stock_qty', sqlType: 'INT', nullable: false },
    ],
    data: {
      columns: ['product_id', 'product_name', 'category', 'price_inr', 'stock_qty'],
      rows: [
        [201, 'Wireless Mouse', 'Electronics', 799.0, 120],
        [202, 'Mechanical Keyboard', 'Electronics', 3499.0, 45],
        [203, 'Laptop Stand', 'Accessories', 1299.0, 80],
        [204, 'USB-C Hub', 'Accessories', 1899.0, 60],
        [205, 'Noise Cancelling Headphones', 'Electronics', 6999.0, 25],
        [206, 'Cotton Kurta', 'Apparel', 1499.0, 90],
        [207, 'Running Shoes', 'Footwear', 2999.0, 50],
        [208, 'Office Chair', 'Furniture', 8999.0, 15],
        [209, 'Desk Lamp', 'Furniture', 1199.0, 40],
        [210, 'Leather Wallet', 'Accessories', 999.0, 70],
      ],
    },
  },
  {
    name: 'orders',
    description:
      '14 customer orders with fulfillment statuses, discounts in INR, and payment modes.',
    columnsMeta: [
      { name: 'order_id', sqlType: 'INT', nullable: false, isPrimaryKey: true },
      {
        name: 'customer_id',
        sqlType: 'INT',
        nullable: false,
        foreignKey: { table: 'customers', column: 'customer_id' },
      },
      { name: 'order_date', sqlType: 'DATE', nullable: false },
      { name: 'status', sqlType: 'VARCHAR(20)', nullable: false },
      { name: 'discount_inr', sqlType: 'DECIMAL(10,2)', nullable: true },
      { name: 'payment_mode', sqlType: 'VARCHAR(30)', nullable: false },
    ],
    data: {
      columns: ['order_id', 'customer_id', 'order_date', 'status', 'discount_inr', 'payment_mode'],
      rows: [
        [1001, 1, '2025-01-12', 'Delivered', 500.0, 'UPI'],
        [1002, 2, '2025-01-18', 'Delivered', null, 'COD'],
        [1003, 3, '2025-01-25', 'Delivered', 1000.0, 'Credit Card'],
        [1004, 1, '2025-02-05', 'Delivered', 200.0, 'UPI'],
        [1005, 4, '2025-02-14', 'Cancelled', null, 'COD'],
        [1006, 5, '2025-02-20', 'Delivered', 300.0, 'Net Banking'],
        [1007, 6, '2025-02-26', 'Delivered', 500.0, 'Credit Card'],
        [1008, 3, '2025-03-04', 'Delivered', null, 'Credit Card'],
        [1009, 7, '2025-03-11', 'Shipped', 100.0, 'UPI'],
        [1010, 8, '2025-03-19', 'Delivered', 800.0, 'Net Banking'],
        [1011, 1, '2025-03-27', 'Delivered', null, 'UPI'],
        [1012, 5, '2025-04-03', 'Delivered', 400.0, 'UPI'],
        [1013, 6, '2025-04-09', 'Cancelled', null, 'Credit Card'],
        [1014, 2, '2025-04-15', 'Delivered', 150.0, 'UPI'],
      ],
    },
  },
  {
    name: 'order_items',
    description:
      '20 order line items mapping each order to purchased products, quantities, and unit prices.',
    columnsMeta: [
      { name: 'item_id', sqlType: 'INT', nullable: false, isPrimaryKey: true },
      {
        name: 'order_id',
        sqlType: 'INT',
        nullable: false,
        foreignKey: { table: 'orders', column: 'order_id' },
      },
      {
        name: 'product_id',
        sqlType: 'INT',
        nullable: false,
        foreignKey: { table: 'products', column: 'product_id' },
      },
      { name: 'quantity', sqlType: 'INT', nullable: false },
      { name: 'unit_price_inr', sqlType: 'DECIMAL(10,2)', nullable: false },
    ],
    data: {
      columns: ['item_id', 'order_id', 'product_id', 'quantity', 'unit_price_inr'],
      rows: [
        [1, 1001, 202, 1, 3499.0],
        [2, 1001, 201, 2, 799.0],
        [3, 1002, 206, 2, 1499.0],
        [4, 1003, 208, 1, 8999.0],
        [5, 1003, 203, 2, 1299.0],
        [6, 1004, 204, 1, 1899.0],
        [7, 1004, 209, 1, 1199.0],
        [8, 1005, 207, 1, 2999.0],
        [9, 1006, 205, 1, 6999.0],
        [10, 1007, 207, 1, 2999.0],
        [11, 1007, 206, 1, 1499.0],
        [12, 1008, 202, 2, 3499.0],
        [13, 1009, 201, 3, 799.0],
        [14, 1010, 208, 1, 8999.0],
        [15, 1010, 205, 1, 6999.0],
        [16, 1011, 203, 1, 1299.0],
        [17, 1012, 204, 2, 1899.0],
        [18, 1013, 201, 1, 799.0],
        [19, 1014, 209, 2, 1199.0],
        [20, 1014, 206, 1, 1499.0],
      ],
    },
  },
  {
    name: 'raw_customer_leads',
    description:
      '8 uncleaned lead records with intentional leading/trailing spaces, mixed casing, NULLs, and duplicates for Module 8.',
    columnsMeta: [
      { name: 'lead_id', sqlType: 'INT', nullable: false, isPrimaryKey: true },
      { name: 'lead_name', sqlType: 'VARCHAR(80)', nullable: false },
      { name: 'email', sqlType: 'VARCHAR(100)', nullable: true },
      { name: 'phone', sqlType: 'VARCHAR(30)', nullable: true },
      { name: 'city', sqlType: 'VARCHAR(50)', nullable: true },
      { name: 'created_date', sqlType: 'DATE', nullable: false },
    ],
    data: {
      columns: ['lead_id', 'lead_name', 'email', 'phone', 'city', 'created_date'],
      rows: [
        [1, ' Nikhil Kapoor ', 'NIKHIL.K@GMAIL.COM', '98765-43210', 'mumbai', '2025-01-05'],
        [2, 'Nikhil Kapoor', 'nikhil.k@gmail.com', '98765-43210', 'Mumbai', '2025-01-12'],
        [3, ' Sarah Thomas', 'sarah.t@outlook.com ', '91234 56789', null, '2025-01-20'],
        [4, 'Manish Tiwari', null, '99887-76655', 'Delhi', '2025-02-02'],
        [5, 'Manish Tiwari', 'manish.tiwari@gmail.com', '99887-76655', 'Delhi', '2025-02-10'],
        [6, 'Ritika Jain', 'ritika.jain@yahoo.in', null, ' Pune ', '2025-02-14'],
        [7, 'Alex Carter', 'alex.carter@gmail.com', '90011-22334', 'bengaluru', '2025-02-18'],
        [8, 'Alex Carter', 'alex.carter@gmail.com', '90011-22334', 'Bengaluru', '2025-02-22'],
      ],
    },
  },
];

export const BHARAT_STORE_TABLES_MAP: Record<string, TableData> = Object.fromEntries(
  BHARAT_STORE_TABLES.map((t) => [t.name, t.data])
);
