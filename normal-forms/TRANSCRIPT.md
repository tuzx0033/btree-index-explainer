# Database normal forms

## Transcript

### 1. A table of orders

Normal forms are rules for organizing a database table, like this hardware shop’s orders, so facts don’t repeat.

### 2. One price, twice

The hammer’s list price is typed in twice, so raising it in one row leaves the other at $12.

### 3. First normal form

First normal form, or 1NF, needs one value per cell, so the hammer and paint get separate rows.

### 4. The key

1NF also needs a key, the column or columns that tell rows apart. Here it takes both order and item.

### 5. Depending on the key

Quantity depends on the whole key, because you need both the order and the item to look it up.

### 6. Second normal form

Second normal form, or 2NF, says no other column may depend on only part of the key.

### 7. New tables

The order alone gives the customer, and the item alone gives list price, so each gets its own table.

### 8. Third normal form

Third normal form, 3NF, says other columns depend only on the key. Home city depends on customer, so it moves.

### 9. Split the table

Each form keeps the earlier rules. Here, 2NF and 3NF split the table until no fact repeats.

### 10. One list price

Both hammer rows now link to one list price, so one change fixes both. What Ben paid is a separate fact.

## Recap

### One value per cell

1NF needs one value per cell and a key for each row.

### The whole key

2NF adds that other columns depend on the whole key.

### Only the key

3NF adds that other columns depend on nothing but the key.