INSERT OR IGNORE INTO branches (id, name) VALUES
  (1, 'Central'),
  (2, 'Beach Road'),
  (3, 'Mall');

INSERT OR IGNORE INTO sales
  (id, bill_number, branch_id, employee_name, sale_date, payment_method, subtotal_minor, tax_minor, total_minor)
VALUES
  (1, '#10482', 1, 'Asha Kumar', '2026-12-21', 'Card', 128000, 6400, 134400),
  (2, '#10481', 2, 'Ravi Menon', '2026-12-21', 'UPI', 46000, 2300, 48300),
  (3, '#10480', 3, 'Leena Paul', '2026-12-21', 'Cash', 89000, 4450, 93450),
  (4, '#10479', 1, 'Asha Kumar', '2026-12-20', 'UPI', 75000, 3750, 78750),
  (5, '#10478', 2, 'Ravi Menon', '2026-12-20', 'Card', 112000, 5600, 117600),
  (6, '#10477', 3, 'Leena Paul', '2026-12-19', 'Cash', 67500, 3375, 70875);

INSERT OR IGNORE INTO sale_lines (sale_id, product_name, quantity, unit_price_minor) VALUES
  (1, 'Classic Cone', 2, 8000),
  (1, 'Berry Sundae', 1, 12000),
  (2, 'Chocolate Cup', 2, 9500),
  (2, 'Mint Scoop', 1, 8500),
  (3, 'Berry Sundae', 2, 12000),
  (3, 'Classic Cone', 3, 8000),
  (3, 'Mint Scoop', 1, 8500),
  (4, 'Classic Cone', 4, 8000),
  (4, 'Mint Scoop', 1, 8500),
  (5, 'Chocolate Cup', 3, 9500),
  (5, 'Berry Sundae', 1, 12000),
  (6, 'Classic Cone', 3, 8000),
  (6, 'Mint Scoop', 1, 8500),
  (6, 'Mint Scoop', 1, 8500);
