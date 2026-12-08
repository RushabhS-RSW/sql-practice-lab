# SQL Practice Lab — MySQL & PostgreSQL

A local web app to practise SQL on real tables, check your answers automatically and revise interview questions.

## Run

```bash
brew services start mysql
brew services start postgresql@17
npm install        # first time only
npm run setup      # creates database `sql_practice` + 5 tables in BOTH engines (also resets data)
npm start          # → http://localhost:3000
```

Credentials live in `config.js` (MySQL `root` / `password`, PostgreSQL `root` / `password`).

## Tables (database `sql_practice`)

| table | what it holds |
|---|---|
| `departments` | 6 departments (one has no employees) |
| `employees` | 15 employees, self-referencing `manager_id`, some NULL email/department |
| `customers` | 11 customers, includes duplicate emails |
| `products` | 10 products in 3 categories |
| `orders` | 20 orders (customer × product × quantity, status) |

## Tabs

- **Practice**: 42 exercises (beginner / intermediate / advanced). Each one shows the task, the current data of the tables it uses, and the expected output. Write a query and press **Ctrl/⌘ + Enter**; the app compares your result with the expected one. Switch MySQL ↔ PostgreSQL at the top right.
  INSERT / UPDATE / DELETE exercises run in a transaction that is rolled back, so the data never changes.
- **Interview Q&A**: 49 questions with answers, filtered by level, by topic (MySQL / PostgreSQL / differences) or by search. Includes a 🎲 mock interview and "I know this" tracking.
- **Playground**: run any SQL. It is rolled back unless you tick *Commit*.
- **Tables**: the schema and data of all 5 tables.

**↺ Reset DB** drops the tables and recreates them with the original data.

## Add your own questions

- Exercises: `exercises.js` (give a `solution`; the expected output is generated from it automatically).
- Interview questions: `interview.js`.
