# How a B-tree index works

## Transcript

### 1. The table

A B-tree index helps a database find one row fast, like customer 57 in this shop’s table of customers.

### 2. Checking every row

Picture each row as a house. They’re in no order, so finding 57 can mean checking every house.

### 3. Keys and leaves

An index is a sorted copy of the customer numbers, called keys, kept in small groups called leaves.

### 4. Guide signs

A B-tree index adds guide signs that branch like a tree. Every leaf is the same distance down.

### 5. Three stops

Since 57 is between 30 and 60, take the middle branch. It’s past 50, so go right.

### 6. The row

In the leaf, 57 points to where that customer’s row is kept, so one more step fetches it.

### 7. A range

Leaves link in order, so finding keys 57 to 64 takes one ride down and a short slide.

### 8. A split

Adding keys is extra work. When 58 joins a full leaf, the leaf splits and its sign gains a key.

### 9. More rows

Real signs and leaves are big. At 100 keys each, one more stop covers about 100 times the rows.

## Recap

### Signs point the way

Key 57 took 3 stops and a fetch, not 27 house checks.

### Short and wide

At 100 keys each, 4 stops reach about 100 million rows.

### Indexes aren’t free

Adding, deleting or changing a key means extra work updating the index.