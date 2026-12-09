-- Create and query a table
CREATE TABLE people (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    email       TEXT UNIQUE,
    created_at  TIMESTAMP DEFAULT NOW()
);

INSERT INTO people (name, email)
VALUES ('Skye', 'skye@example.com'),
       ('Bradders', NULL);

/* Join with a CTE */
WITH recent AS (
    SELECT id, name
    FROM people
    WHERE created_at > NOW() - INTERVAL '7 days'
)
SELECT r.name, COUNT(o.id) AS orders, SUM(o.total) / 100.0 AS revenue
FROM recent r
LEFT JOIN orders o ON o.person_id = r.id
WHERE r.name LIKE 'S%' AND o.total BETWEEN 10 AND 500
GROUP BY r.name
HAVING COUNT(o.id) > 0
ORDER BY revenue DESC
LIMIT 10;
