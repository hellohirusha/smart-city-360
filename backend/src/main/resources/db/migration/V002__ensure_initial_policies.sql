INSERT INTO policy (name, expression)
SELECT 'Night noise threshold', 'noise > 45 AND hour >= 22' WHERE NOT EXISTS (SELECT 1 FROM policy WHERE name = 'Night noise threshold');
INSERT INTO policy (name, expression)
SELECT 'Parking occupancy', 'occupancy >= 90' WHERE NOT EXISTS (SELECT 1 FROM policy WHERE name = 'Parking occupancy');
