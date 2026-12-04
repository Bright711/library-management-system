
# Library Management System

A library management system data layer built using NestJS, Prisma ORM, and PostgreSQL.

## Technologies Used

- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL

## Database Schema

The database consists of four primary models:

1. **User:** Stores user information, including name, email, password, and role.
2. **Genre:** Stores book categories and their descriptions.
3. **Book:** Stores book information and references its corresponding genre.
4. **Review:** Stores user ratings and comments about books.

### Schema Decisions

The database uses a relational design consisting of User, Genre, Book, and Review models. One important design decision was to make Book reference Genre through a foreign key (`genreId`) rather than embedding genre information directly inside the Book model.

This approach was selected for several reasons.

**1. Data normalization**

Separating genres from books reduces unnecessary data duplication. For example, if twenty books belong to the Technology genre, the genre name and description do not need to be stored independently in all twenty book records.

**2. Data consistency**

A dedicated Genre table ensures that books reference existing genres. The foreign-key relationship prevents books from referencing nonexistent genre records.

**3. Easier maintenance**

If a genre's description or other information changes, the update only needs to happen once in the Genre table. All associated books continue referencing the updated genre.

**4. Improved scalability**

A separate Genre model makes it easier to introduce additional functionality, such as genre descriptions, genre management, and filtering books by category.

**5. Efficient querying**

Prisma supports relational queries through `include` and `select`. This allows the application to retrieve books together with their associated genre information without duplicating genre data.

For these reasons, the one-to-many relationship between Genre and Book provides a more maintainable and consistent database structure.

### Additional Relationship: Reviews

The optional Review model introduces relationships between users and books.

Each review belongs to one user and one book. A user can review multiple books, while a book can receive reviews from multiple users.

A composite unique constraint on `bookId` and `userId` prevents the same user from reviewing the same book more than once.

### Prisma vs. Document Databases

One difference I noticed when modeling data in Prisma compared with a document database is how relationships are represented.

In Prisma with PostgreSQL, relationships are explicitly defined using foreign keys and relation fields. In a document database, related information can instead be embedded inside another document or referenced separately.

For example, a book in a document database could contain its genre name directly. In Prisma, I used a separate Genre model and a `genreId` foreign key. This makes relational integrity and data consistency easier to enforce.

## Database Migration and Seeding

The database schema can be migrated using:

```bash
npx prisma migrate dev --name init
```

The database can be populated using:

```bash
npx prisma db seed
```

The seed script creates four genres and sixteen books distributed equally across the genres.

## Environment Configuration

Create a `.env` file inside the `api` directory and configure the PostgreSQL connection using `DATABASE_URL`.

Do not commit actual database credentials to version control.

## Conclusion

The implemented data layer provides a structured relational database for managing library users, book genres, books, and reviews. Prisma provides type-safe database access, while PostgreSQL enforces relational integrity and supports reliable data storage.
