// Schema + sample data. Written in SQL that runs on BOTH MySQL and PostgreSQL.

const TABLES = ['departments', 'employees', 'customers', 'products', 'orders'];

const SCHEMA = `
CREATE TABLE departments (
  id        INT PRIMARY KEY,
  name      VARCHAR(50) NOT NULL,
  location  VARCHAR(50)
);

CREATE TABLE employees (
  id            INT PRIMARY KEY,
  first_name    VARCHAR(50) NOT NULL,
  last_name     VARCHAR(50) NOT NULL,
  email         VARCHAR(100),
  department_id INT,
  manager_id    INT,
  salary        DECIMAL(10,2) NOT NULL,
  hire_date     DATE NOT NULL,
  FOREIGN KEY (department_id) REFERENCES departments(id),
  FOREIGN KEY (manager_id) REFERENCES employees(id)
);

CREATE TABLE customers (
  id           INT PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  email        VARCHAR(100),
  city         VARCHAR(50),
  country      VARCHAR(50),
  signup_date  DATE
);

CREATE TABLE products (
  id        INT PRIMARY KEY,
  name      VARCHAR(100) NOT NULL,
  category  VARCHAR(50) NOT NULL,
  price     DECIMAL(10,2) NOT NULL,
  stock     INT NOT NULL
);

CREATE TABLE orders (
  id           INT PRIMARY KEY,
  customer_id  INT NOT NULL,
  product_id   INT NOT NULL,
  quantity     INT NOT NULL,
  order_date   DATE NOT NULL,
  status       VARCHAR(20) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
`;

const DATA = `
INSERT INTO departments (id, name, location) VALUES
(1, 'Engineering', 'Bangalore'),
(2, 'Sales', 'Mumbai'),
(3, 'Marketing', 'Pune'),
(4, 'HR', 'Delhi'),
(5, 'Finance', 'Mumbai'),
(6, 'Legal', 'Chennai');

INSERT INTO employees (id, first_name, last_name, email, department_id, manager_id, salary, hire_date) VALUES
(1,  'Aarav',  'Sharma',  'aarav@corp.com',  1, NULL, 150000.00, '2018-03-12'),
(2,  'Priya',  'Mehta',   'priya@corp.com',  1, 1,    95000.00,  '2019-07-01'),
(3,  'Rohan',  'Verma',   'rohan@corp.com',  1, 2,    98000.00,  '2021-01-15'),
(4,  'Sneha',  'Iyer',    'sneha@corp.com',  1, 2,    72000.00,  '2023-04-10'),
(5,  'Karan',  'Patel',   'karan@corp.com',  2, 1,    85000.00,  '2019-11-20'),
(6,  'Neha',   'Gupta',   NULL,              2, 5,    62000.00,  '2022-02-28'),
(7,  'Vikram', 'Singh',   'vikram@corp.com', 2, 5,    62000.00,  '2023-08-05'),
(8,  'Ananya', 'Rao',     'ananya@corp.com', 3, 1,    78000.00,  '2020-06-18'),
(9,  'Arjun',  'Nair',    'arjun@corp.com',  3, 8,    54000.00,  '2023-12-01'),
(10, 'Isha',   'Kapoor',  'isha@corp.com',   4, 1,    58000.00,  '2021-09-09'),
(11, 'Dev',    'Joshi',   NULL,              4, 10,   45000.00,  '2024-03-22'),
(12, 'Meera',  'Reddy',   'meera@corp.com',  5, 1,    91000.00,  '2020-01-06'),
(13, 'Rahul',  'Das',     'rahul@corp.com',  5, 12,   67000.00,  '2022-10-14'),
(14, 'Tara',   'Bose',    'tara@corp.com',   NULL, 1, 50000.00,  '2025-01-20'),
(15, 'Kabir',  'Malhotra','kabir@corp.com',  1, 2,    72000.00,  '2024-07-30');

INSERT INTO customers (id, name, email, city, country, signup_date) VALUES
(1,  'Amit Kumar',     'amit@mail.com',    'Mumbai',    'India', '2024-01-05'),
(2,  'Bella Thomas',   'bella@mail.com',   'London',    'UK',    '2024-02-11'),
(3,  'Chen Wei',       'chen@mail.com',    'Singapore', 'Singapore', '2024-03-19'),
(4,  'Divya Menon',    'divya@mail.com',   'Bangalore', 'India', '2024-05-23'),
(5,  'Ethan Brooks',   'ethan@mail.com',   'New York',  'USA',   '2024-06-30'),
(6,  'Fatima Khan',    'fatima@mail.com',  'Delhi',     'India', '2024-08-14'),
(7,  'George Miller',  'george@mail.com',  'London',    'UK',    '2024-09-02'),
(8,  'Aisha Ali',      'aisha@mail.com',   'Mumbai',    'India', '2025-01-17'),
(9,  'Amit K.',        'amit@mail.com',    'Mumbai',    'India', '2025-03-08'),
(10, 'Hiro Tanaka',    'hiro@mail.com',    'Tokyo',     'Japan', '2025-04-25'),
(11, 'Bella T.',       'bella@mail.com',   'London',    'UK',    '2025-06-12');

INSERT INTO products (id, name, category, price, stock) VALUES
(1,  'Laptop Pro 14',      'Electronics', 120000.00, 15),
(2,  'Wireless Mouse',     'Electronics', 1500.00,   200),
(3,  'Noise Cancel Headset','Electronics', 18000.00, 40),
(4,  '4K Monitor',         'Electronics', 35000.00,  25),
(5,  'SQL for Humans',     'Books',       899.00,    120),
(6,  'Clean Code',         'Books',       2499.00,   60),
(7,  'Data Modeling 101',  'Books',       1299.00,   0),
(8,  'Standing Desk',      'Furniture',   28000.00,  10),
(9,  'Ergo Chair',         'Furniture',   22000.00,  12),
(10, 'Desk Lamp',          'Furniture',   1800.00,   75);

INSERT INTO orders (id, customer_id, product_id, quantity, order_date, status) VALUES
(1,  1, 1, 1, '2026-01-04', 'delivered'),
(2,  1, 2, 2, '2026-01-04', 'delivered'),
(3,  2, 5, 3, '2026-01-12', 'delivered'),
(4,  3, 4, 2, '2026-01-20', 'delivered'),
(5,  4, 8, 1, '2026-02-02', 'delivered'),
(6,  5, 3, 1, '2026-02-09', 'cancelled'),
(7,  2, 2, 1, '2026-02-15', 'delivered'),
(8,  6, 9, 2, '2026-02-21', 'shipped'),
(9,  1, 3, 1, '2026-03-01', 'delivered'),
(10, 7, 2, 5, '2026-03-07', 'delivered'),
(11, 3, 1, 1, '2026-03-15', 'shipped'),
(12, 8, 10, 3, '2026-03-22', 'pending'),
(13, 1, 5, 2, '2026-04-02', 'delivered'),
(14, 5, 4, 1, '2026-04-10', 'delivered'),
(15, 6, 6, 4, '2026-04-18', 'cancelled'),
(16, 1, 8, 1, '2026-05-05', 'shipped'),
(17, 10, 1, 2, '2026-05-11', 'pending'),
(18, 2, 9, 1, '2026-05-19', 'pending'),
(19, 3, 2, 10, '2026-05-25', 'delivered'),
(20, 8, 3, 1, '2026-06-03', 'pending');
`;

module.exports = { TABLES, SCHEMA, DATA };
