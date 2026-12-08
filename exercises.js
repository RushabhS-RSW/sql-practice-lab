// Practice exercises.
//  solution : string (same for both DBs) or { mysql, postgres }
//  check    : for INSERT/UPDATE/DELETE tasks – a SELECT run after your statement;
//             its result is what gets compared with the expected output.
//  ordered  : true → row order matters (task asks for ORDER BY)
// Expected output is generated live by running the solution (then rolled back).

module.exports = [
  /* ============================== BEGINNER ============================== */
  {
    id: 'b1', level: 'beginner', concept: 'SELECT', tables: ['employees'],
    title: 'List every employee',
    task: 'Return the first_name, last_name and salary of all employees.',
    hint: 'SELECT col1, col2 FROM table;',
    solution: 'SELECT first_name, last_name, salary FROM employees;',
  },
  {
    id: 'b2', level: 'beginner', concept: 'WHERE', tables: ['employees'],
    title: 'Engineering team',
    task: 'Return id, first_name and salary of employees whose department_id is 1.',
    hint: 'Filter with WHERE department_id = 1.',
    solution: 'SELECT id, first_name, salary FROM employees WHERE department_id = 1;',
  },
  {
    id: 'b3', level: 'beginner', concept: 'ORDER BY', tables: ['employees'], ordered: true,
    title: 'High earners, highest first',
    task: 'Return first_name and salary of employees earning more than 70000, sorted by salary from highest to lowest. For equal salaries sort by first_name A→Z.',
    hint: 'ORDER BY salary DESC, first_name ASC',
    solution: 'SELECT first_name, salary FROM employees WHERE salary > 70000 ORDER BY salary DESC, first_name;',
  },
  {
    id: 'b4', level: 'beginner', concept: 'DISTINCT', tables: ['customers'], ordered: true,
    title: 'Unique customer cities',
    task: 'Return the list of distinct cities that customers live in, sorted alphabetically.',
    hint: 'SELECT DISTINCT ...',
    solution: 'SELECT DISTINCT city FROM customers ORDER BY city;',
  },
  {
    id: 'b5', level: 'beginner', concept: 'AND / comparison', tables: ['products'],
    title: 'Affordable electronics',
    task: "Return name and price of products in the 'Electronics' category that cost less than 50000.",
    hint: "WHERE category = 'Electronics' AND price < 50000",
    solution: "SELECT name, price FROM products WHERE category = 'Electronics' AND price < 50000;",
  },
  {
    id: 'b6', level: 'beginner', concept: 'COUNT / aggregate', tables: ['employees'],
    title: 'Headcount and payroll',
    task: 'Return a single row with: total number of employees (total_employees), the sum of all salaries (total_salary) and the maximum salary (max_salary).',
    hint: 'COUNT(*), SUM(), MAX()',
    solution: 'SELECT COUNT(*) AS total_employees, SUM(salary) AS total_salary, MAX(salary) AS max_salary FROM employees;',
  },
  {
    id: 'b7', level: 'beginner', concept: 'IS NULL', tables: ['employees'],
    title: 'Missing data',
    task: 'Return id, first_name, email and department_id of employees who have NO email OR NO department.',
    hint: '= NULL never works. Use IS NULL.',
    solution: 'SELECT id, first_name, email, department_id FROM employees WHERE email IS NULL OR department_id IS NULL;',
  },
  {
    id: 'b8', level: 'beginner', concept: 'LIKE', tables: ['customers'],
    title: "Names starting with 'A'",
    task: "Return id and name of customers whose name starts with the letter 'A'.",
    hint: "LIKE 'A%'",
    solution: "SELECT id, name FROM customers WHERE name LIKE 'A%';",
  },
  {
    id: 'b9', level: 'beginner', concept: 'LIMIT', tables: ['products'], ordered: true,
    title: 'Top 3 most expensive products',
    task: 'Return name and price of the 3 most expensive products, most expensive first.',
    hint: 'ORDER BY price DESC LIMIT 3',
    solution: 'SELECT name, price FROM products ORDER BY price DESC LIMIT 3;',
  },
  {
    id: 'b10', level: 'beginner', concept: 'BETWEEN / dates', tables: ['employees'], ordered: true,
    title: 'Hired in 2023',
    task: 'Return first_name and hire_date of employees hired during the year 2023, ordered by hire_date.',
    hint: "hire_date BETWEEN '2023-01-01' AND '2023-12-31'",
    solution: "SELECT first_name, hire_date FROM employees WHERE hire_date BETWEEN '2023-01-01' AND '2023-12-31' ORDER BY hire_date;",
  },
  {
    id: 'b11', level: 'beginner', concept: 'IN', tables: ['orders'],
    title: 'Open orders',
    task: "Return id, customer_id and status of orders whose status is 'pending' or 'shipped'.",
    hint: "status IN ('pending', 'shipped')",
    solution: "SELECT id, customer_id, status FROM orders WHERE status IN ('pending', 'shipped');",
  },
  {
    id: 'b12', level: 'beginner', concept: 'GROUP BY', tables: ['products'], ordered: true,
    title: 'Products per category',
    task: 'For each product category return category and the number of products (product_count), sorted by category.',
    hint: 'GROUP BY category',
    solution: 'SELECT category, COUNT(*) AS product_count FROM products GROUP BY category ORDER BY category;',
  },
  {
    id: 'b13', level: 'beginner', concept: 'UPDATE', tables: ['products'],
    title: 'Book price increase',
    task: "Increase the price of every product in the 'Books' category by 10%. (Write an UPDATE statement.)",
    hint: 'UPDATE products SET price = price * 1.10 WHERE ...',
    solution: "UPDATE products SET price = price * 1.10 WHERE category = 'Books';",
    check: 'SELECT id, name, category, price FROM products ORDER BY id;',
  },
  {
    id: 'b14', level: 'beginner', concept: 'INSERT', tables: ['departments'],
    title: 'Add a department',
    task: "Insert a new department with id 7, name 'Operations', location 'Hyderabad'.",
    hint: 'INSERT INTO departments (id, name, location) VALUES (...);',
    solution: "INSERT INTO departments (id, name, location) VALUES (7, 'Operations', 'Hyderabad');",
    check: 'SELECT id, name, location FROM departments ORDER BY id;',
  },
  {
    id: 'b15', level: 'beginner', concept: 'DELETE', tables: ['orders'],
    title: 'Remove cancelled orders',
    task: "Delete every order whose status is 'cancelled'.",
    hint: 'DELETE FROM orders WHERE ...',
    solution: "DELETE FROM orders WHERE status = 'cancelled';",
    check: 'SELECT id, status FROM orders ORDER BY id;',
  },

  /* ============================ INTERMEDIATE ============================ */
  {
    id: 'i1', level: 'intermediate', concept: 'INNER JOIN', tables: ['employees', 'departments'],
    title: 'Employee with department name',
    task: "Return each employee's full name as full_name ('First Last') and their department name as department. Employees without a department should NOT appear.",
    hint: "CONCAT(first_name, ' ', last_name) works in both MySQL and PostgreSQL.",
    solution:
      "SELECT CONCAT(e.first_name, ' ', e.last_name) AS full_name, d.name AS department\nFROM employees e\nJOIN departments d ON d.id = e.department_id;",
  },
  {
    id: 'i2', level: 'intermediate', concept: 'LEFT JOIN + GROUP BY', tables: ['departments', 'employees'], ordered: true,
    title: 'Headcount per department (including empty ones)',
    task: 'Return every department name and how many employees it has (employee_count). Departments with zero employees must show 0. Sort by employee_count desc, then name.',
    hint: 'LEFT JOIN from departments and COUNT(e.id) — not COUNT(*).',
    solution:
      'SELECT d.name, COUNT(e.id) AS employee_count\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.id\nGROUP BY d.id, d.name\nORDER BY employee_count DESC, d.name;',
  },
  {
    id: 'i3', level: 'intermediate', concept: 'HAVING', tables: ['employees', 'departments'], ordered: true,
    title: 'Well-paid departments',
    task: 'Return department name and average salary rounded to 2 decimals (avg_salary), only for departments whose average salary is above 70000. Sort by avg_salary desc.',
    hint: 'Filter aggregates with HAVING, not WHERE.',
    solution:
      'SELECT d.name, ROUND(AVG(e.salary), 2) AS avg_salary\nFROM employees e\nJOIN departments d ON d.id = e.department_id\nGROUP BY d.id, d.name\nHAVING AVG(e.salary) > 70000\nORDER BY avg_salary DESC;',
  },
  {
    id: 'i4', level: 'intermediate', concept: 'Anti-join', tables: ['customers', 'orders'],
    title: 'Customers who never ordered',
    task: 'Return id and name of customers who have never placed any order.',
    hint: 'LEFT JOIN ... WHERE o.id IS NULL, or NOT EXISTS.',
    solution:
      'SELECT c.id, c.name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nWHERE o.id IS NULL;',
  },
  {
    id: 'i5', level: 'intermediate', concept: 'JOIN + SUM', tables: ['orders', 'products'], ordered: true,
    title: 'Revenue by category',
    task: "Return category and total revenue (revenue = quantity × price) for all orders that are NOT 'cancelled'. Sort by revenue desc.",
    hint: 'SUM(o.quantity * p.price)',
    solution:
      "SELECT p.category, SUM(o.quantity * p.price) AS revenue\nFROM orders o\nJOIN products p ON p.id = o.product_id\nWHERE o.status <> 'cancelled'\nGROUP BY p.category\nORDER BY revenue DESC;",
  },
  {
    id: 'i6', level: 'intermediate', concept: 'SELF JOIN', tables: ['employees'],
    title: 'Employees with their manager',
    task: "Return employee first_name as employee and their manager's first_name as manager. The top boss (no manager) should show NULL as manager.",
    hint: 'Join employees to itself: employees e LEFT JOIN employees m ON m.id = e.manager_id',
    solution:
      'SELECT e.first_name AS employee, m.first_name AS manager\nFROM employees e\nLEFT JOIN employees m ON m.id = e.manager_id;',
  },
  {
    id: 'i7', level: 'intermediate', concept: 'Subquery', tables: ['employees'],
    title: 'Second highest salary',
    task: 'Return the second highest DISTINCT salary in the company as second_highest.',
    hint: 'MAX(salary) WHERE salary < (SELECT MAX(salary) ...)',
    solution:
      'SELECT MAX(salary) AS second_highest\nFROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees);',
  },
  {
    id: 'i8', level: 'intermediate', concept: 'Find duplicates', tables: ['customers'],
    title: 'Duplicate customer emails',
    task: 'Return each email that appears more than once in customers and how many times it appears (cnt).',
    hint: 'GROUP BY email HAVING COUNT(*) > 1',
    solution: 'SELECT email, COUNT(*) AS cnt FROM customers GROUP BY email HAVING COUNT(*) > 1;',
  },
  {
    id: 'i9', level: 'intermediate', concept: 'Date formatting', tables: ['orders'], ordered: true,
    title: 'Orders per month',
    task: "Return the month as month in 'YYYY-MM' format and the number of orders (order_count) for each month, sorted by month.",
    hint: "MySQL: DATE_FORMAT(order_date, '%Y-%m')   PostgreSQL: TO_CHAR(order_date, 'YYYY-MM')",
    solution: {
      mysql: "SELECT DATE_FORMAT(order_date, '%Y-%m') AS month, COUNT(*) AS order_count\nFROM orders\nGROUP BY month\nORDER BY month;",
      postgres: "SELECT TO_CHAR(order_date, 'YYYY-MM') AS month, COUNT(*) AS order_count\nFROM orders\nGROUP BY month\nORDER BY month;",
    },
  },
  {
    id: 'i10', level: 'intermediate', concept: 'Scalar subquery', tables: ['employees'],
    title: 'Above company average',
    task: 'Return first_name and salary of employees who earn more than the average salary of the whole company.',
    hint: 'WHERE salary > (SELECT AVG(salary) FROM employees)',
    solution: 'SELECT first_name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees);',
  },
  {
    id: 'i11', level: 'intermediate', concept: 'CASE', tables: ['products'],
    title: 'Price bands',
    task: "Return name, price and price_band where price_band is 'Budget' (< 2000), 'Mid' (2000 to 25000 inclusive) or 'Premium' (> 25000).",
    hint: 'CASE WHEN ... THEN ... ELSE ... END',
    solution:
      "SELECT name, price,\n  CASE WHEN price < 2000 THEN 'Budget'\n       WHEN price <= 25000 THEN 'Mid'\n       ELSE 'Premium' END AS price_band\nFROM products;",
  },
  {
    id: 'i12', level: 'intermediate', concept: 'NOT EXISTS', tables: ['products', 'orders'],
    title: 'Products never ordered',
    task: 'Return id and name of products that appear in no order at all.',
    hint: 'WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.product_id = p.id)',
    solution:
      'SELECT p.id, p.name FROM products p\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.product_id = p.id);',
  },
  {
    id: 'i13', level: 'intermediate', concept: 'UPDATE with subquery', tables: ['employees', 'departments'],
    title: 'Raise for the Sales team',
    task: "Give every employee in the 'Sales' department a 5% raise. Use the department NAME, not a hard-coded id.",
    hint: "WHERE department_id = (SELECT id FROM departments WHERE name = 'Sales')",
    solution:
      "UPDATE employees SET salary = salary * 1.05\nWHERE department_id = (SELECT id FROM departments WHERE name = 'Sales');",
    check: 'SELECT id, first_name, department_id, salary FROM employees ORDER BY id;',
  },
  {
    id: 'i14', level: 'intermediate', concept: 'Multiple JOINs', tables: ['orders', 'customers', 'products'], ordered: true,
    title: 'Order details report',
    task: "For orders with status 'pending', return order id, customer name (customer), product name (product) and line total (quantity × price as total). Sort by order id.",
    hint: 'Join orders → customers and orders → products.',
    solution:
      "SELECT o.id, c.name AS customer, p.name AS product, o.quantity * p.price AS total\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nJOIN products p ON p.id = o.product_id\nWHERE o.status = 'pending'\nORDER BY o.id;",
  },
  {
    id: 'i15', level: 'intermediate', concept: 'Conditional aggregation', tables: ['orders'], ordered: true,
    title: 'Order status pivot per customer',
    task: 'For each customer_id that has orders, return customer_id, delivered, pending, cancelled (counts of orders in each status). Sort by customer_id.',
    hint: "SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END)",
    solution:
      "SELECT customer_id,\n  SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered,\n  SUM(CASE WHEN status = 'pending'   THEN 1 ELSE 0 END) AS pending,\n  SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled\nFROM orders\nGROUP BY customer_id\nORDER BY customer_id;",
  },

  /* ============================== ADVANCED ============================== */
  {
    id: 'a1', level: 'advanced', concept: 'DENSE_RANK()', tables: ['employees', 'departments'], ordered: true,
    title: 'Salary rank inside each department',
    task: 'Return department name, first_name, salary and salary_rank — the DENSE_RANK of salary (highest = 1) within the department. Ignore employees without a department. Sort by department name, then salary_rank, then first_name.',
    hint: 'DENSE_RANK() OVER (PARTITION BY ... ORDER BY salary DESC)',
    solution:
      'SELECT d.name, e.first_name, e.salary,\n  DENSE_RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS salary_rank\nFROM employees e\nJOIN departments d ON d.id = e.department_id\nORDER BY d.name, salary_rank, e.first_name;',
  },
  {
    id: 'a2', level: 'advanced', concept: 'Top-N per group', tables: ['employees', 'departments'], ordered: true,
    title: 'Top 2 earners per department',
    task: 'Return department name, first_name and salary of the 2 highest paid employees in each department (if two share a salary, break the tie by lower employee id). Sort by department name then salary desc.',
    hint: 'ROW_NUMBER() inside a CTE, then WHERE rn <= 2.',
    solution:
      'WITH ranked AS (\n  SELECT e.*, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC, id) AS rn\n  FROM employees e WHERE department_id IS NOT NULL\n)\nSELECT d.name, r.first_name, r.salary\nFROM ranked r JOIN departments d ON d.id = r.department_id\nWHERE r.rn <= 2\nORDER BY d.name, r.salary DESC;',
  },
  {
    id: 'a3', level: 'advanced', concept: 'Running total', tables: ['orders', 'products'], ordered: true,
    title: 'Running revenue',
    task: "For non-cancelled orders, return order id, order_date, line revenue (quantity × price as revenue) and running_total — cumulative revenue ordered by order_date then id. Sort by order_date, id.",
    hint: 'SUM(...) OVER (ORDER BY order_date, id)',
    solution:
      "SELECT o.id, o.order_date, o.quantity * p.price AS revenue,\n  SUM(o.quantity * p.price) OVER (ORDER BY o.order_date, o.id) AS running_total\nFROM orders o JOIN products p ON p.id = o.product_id\nWHERE o.status <> 'cancelled'\nORDER BY o.order_date, o.id;",
  },
  {
    id: 'a4', level: 'advanced', concept: 'Recursive CTE', tables: ['employees'], ordered: true,
    title: 'Org chart levels',
    task: 'Using a recursive CTE, return id, first_name and level of every employee where the CEO (manager_id IS NULL) is level 1, their direct reports level 2, and so on. Sort by level, then id.',
    hint: 'WITH RECURSIVE tree AS (anchor UNION ALL recursive part)',
    solution:
      'WITH RECURSIVE tree AS (\n  SELECT id, first_name, 1 AS level FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.id, e.first_name, t.level + 1\n  FROM employees e JOIN tree t ON e.manager_id = t.id\n)\nSELECT id, first_name, level FROM tree ORDER BY level, id;',
  },
  {
    id: 'a5', level: 'advanced', concept: 'LAG()', tables: ['orders', 'products'], ordered: true,
    title: 'Month-over-month revenue',
    task: "Return month ('YYYY-MM'), revenue (non-cancelled orders) and prev_revenue (previous month's revenue, NULL for the first month). Sort by month.",
    hint: 'Aggregate per month in a CTE, then LAG(revenue) OVER (ORDER BY month).',
    solution: {
      mysql:
        "WITH m AS (\n  SELECT DATE_FORMAT(o.order_date, '%Y-%m') AS month, SUM(o.quantity * p.price) AS revenue\n  FROM orders o JOIN products p ON p.id = o.product_id\n  WHERE o.status <> 'cancelled'\n  GROUP BY month\n)\nSELECT month, revenue, LAG(revenue) OVER (ORDER BY month) AS prev_revenue\nFROM m ORDER BY month;",
      postgres:
        "WITH m AS (\n  SELECT TO_CHAR(o.order_date, 'YYYY-MM') AS month, SUM(o.quantity * p.price) AS revenue\n  FROM orders o JOIN products p ON p.id = o.product_id\n  WHERE o.status <> 'cancelled'\n  GROUP BY 1\n)\nSELECT month, revenue, LAG(revenue) OVER (ORDER BY month) AS prev_revenue\nFROM m ORDER BY month;",
    },
  },
  {
    id: 'a6', level: 'advanced', concept: 'ROW_NUMBER() – first per group', tables: ['orders', 'customers'], ordered: true,
    title: "Each customer's first order",
    task: 'Return customer name, the id of their first order (first_order_id) and its order_date. "First" = earliest order_date, ties broken by lowest order id. Sort by order_date, then name.',
    hint: 'ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, id)',
    solution:
      'WITH f AS (\n  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, id) AS rn\n  FROM orders o\n)\nSELECT c.name, f.id AS first_order_id, f.order_date\nFROM f JOIN customers c ON c.id = f.customer_id\nWHERE f.rn = 1\nORDER BY f.order_date, c.name;',
  },
  {
    id: 'a7', level: 'advanced', concept: 'Delete duplicates', tables: ['customers'],
    title: 'De-duplicate customers',
    task: 'Customers with the same email are duplicates. DELETE the duplicates, keeping only the row with the LOWEST id for each email. (Syntax differs between MySQL and PostgreSQL!)',
    hint: 'MySQL: DELETE c1 FROM customers c1 JOIN customers c2 ON ...   PostgreSQL: DELETE FROM customers c1 USING customers c2 WHERE ...',
    solution: {
      mysql: 'DELETE c1 FROM customers c1\nJOIN customers c2 ON c1.email = c2.email AND c1.id > c2.id;',
      postgres: 'DELETE FROM customers c1\nUSING customers c2\nWHERE c1.email = c2.email AND c1.id > c2.id;',
    },
    check: 'SELECT id, name, email FROM customers ORDER BY id;',
  },
  {
    id: 'a8', level: 'advanced', concept: 'Window over whole set', tables: ['orders', 'customers', 'products'], ordered: true,
    title: 'Share of revenue per customer',
    task: "For non-cancelled orders, return customer name, their total revenue (revenue) and pct_of_total — their percentage of ALL revenue, rounded to 2 decimals. Sort by revenue desc.",
    hint: 'ROUND(SUM(x) * 100.0 / SUM(SUM(x)) OVER (), 2)',
    solution:
      "SELECT c.name, SUM(o.quantity * p.price) AS revenue,\n  ROUND(SUM(o.quantity * p.price) * 100.0 / SUM(SUM(o.quantity * p.price)) OVER (), 2) AS pct_of_total\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nJOIN products p ON p.id = o.product_id\nWHERE o.status <> 'cancelled'\nGROUP BY c.id, c.name\nORDER BY revenue DESC;",
  },
  {
    id: 'a9', level: 'advanced', concept: 'Correlated subquery', tables: ['employees'], ordered: true,
    title: 'Above their department average',
    task: 'Return first_name, department_id and salary of employees who earn more than the average salary of THEIR OWN department. Sort by department_id, salary desc.',
    hint: 'WHERE salary > (SELECT AVG(salary) FROM employees x WHERE x.department_id = e.department_id)',
    solution:
      'SELECT e.first_name, e.department_id, e.salary\nFROM employees e\nWHERE e.salary > (SELECT AVG(x.salary) FROM employees x WHERE x.department_id = e.department_id)\nORDER BY e.department_id, e.salary DESC;',
  },
  {
    id: 'a10', level: 'advanced', concept: 'NTILE()', tables: ['products'], ordered: true,
    title: 'Price quartiles',
    task: 'Split products into 4 price groups with NTILE (cheapest = 1). Return name, price and quartile. Sort by price.',
    hint: 'NTILE(4) OVER (ORDER BY price)',
    solution: 'SELECT name, price, NTILE(4) OVER (ORDER BY price) AS quartile\nFROM products ORDER BY price;',
  },
  {
    id: 'a11', level: 'advanced', concept: 'Gaps / date diff', tables: ['orders'], ordered: true,
    title: 'Days between a customer\'s orders',
    task: "For every order return customer_id, order id, order_date and days_since_prev — number of days since that customer's previous order (NULL for their first). Sort by customer_id, order_date, id.",
    hint: 'MySQL: DATEDIFF(d1, d2)   PostgreSQL: d1 - d2 (date minus date = integer days)',
    solution: {
      mysql:
        'SELECT customer_id, id, order_date,\n  DATEDIFF(order_date, LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, id)) AS days_since_prev\nFROM orders\nORDER BY customer_id, order_date, id;',
      postgres:
        'SELECT customer_id, id, order_date,\n  order_date - LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, id) AS days_since_prev\nFROM orders\nORDER BY customer_id, order_date, id;',
    },
  },
  {
    id: 'a12', level: 'advanced', concept: 'Relational division', tables: ['orders', 'products', 'customers'],
    title: 'Customers who bought from every category',
    task: 'Return id and name of customers who have ordered (any status) at least one product from EVERY product category.',
    hint: 'GROUP BY customer HAVING COUNT(DISTINCT category) = (SELECT COUNT(DISTINCT category) FROM products)',
    solution:
      'SELECT c.id, c.name\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nJOIN products p ON p.id = o.product_id\nGROUP BY c.id, c.name\nHAVING COUNT(DISTINCT p.category) = (SELECT COUNT(DISTINCT category) FROM products);',
  },
];
