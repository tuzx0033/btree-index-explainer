# One-to-many vs. many-to-many

## Transcript

### 1. Lists that link

To get orders right, a pizza shop’s database keeps lists, called tables, and tracks which things go together.

### 2. One-to-many

One scooter can carry many boxes, but each box rides on just one scooter. That link is one-to-many.

### 3. Rows and IDs

In the Boxes table, each box gets its own row. Each scooter gets its own ID number.

### 4. The foreign key

Each box’s row stores its scooter’s ID. A column that points to another table is a foreign key.

### 5. Many-to-many

A pizza can have many toppings, and a topping can go on many pizzas. That link is many-to-many.

### 6. One column fails

A foreign key column holds only one topping per pizza, and cramming in more makes searching hard.

### 7. The junction table

The fix is a junction table, a separate list with one row for each pizza-and-topping pair.

### 8. Two foreign keys

Each row holds two foreign keys. One pizza has many rows, and so does one topping. That’s two one-to-many links.

### 9. Side by side

One-to-many needs only a foreign key on the many side, like the boxes. Many-to-many needs a junction table.

## Recap

### One-to-many

Each box stores its one scooter’s ID as a foreign key.

### Many-to-many

A junction table holds one row per topping on each pizza.

### Check both sides

Use a junction table when each side can have many.