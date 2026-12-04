
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seeding...");

  // Create or retrieve genres
  const genresData = [
    {
      name: "Technology",
      description: "Books about computers, programming and technology."
    },
    {
      name: "Science",
      description: "Books about scientific discoveries and research."
    },
    {
      name: "Fiction",
      description: "Creative stories and imaginary worlds."
    },
    {
      name: "History",
      description: "Books about historical events and civilizations."
    }
  ];

  const genres = await Promise.all(
    genresData.map((genre) =>
      prisma.genre.upsert({
        where: { name: genre.name },
        update: { description: genre.description },
        create: genre
      })
    )
  );

  const genreMap = Object.fromEntries(
    genres.map((genre) => [genre.name, genre.id])
  );

  // Sample book records
  const books = [
    {
      title: "Clean Code",
      author: "Robert C. Martin",
      isbn: "9780132350884",
      publishedYear: 2008,
      genre: "Technology"
    },
    {
      title: "The Pragmatic Programmer",
      author: "Andrew Hunt and David Thomas",
      isbn: "9780135957059",
      publishedYear: 2019,
      genre: "Technology"
    },
    {
      title: "Introduction to Algorithms",
      author: "Thomas H. Cormen",
      isbn: "9780262046305",
      publishedYear: 2022,
      genre: "Technology"
    },
    {
      title: "Design Patterns",
      author: "Erich Gamma",
      isbn: "9780201633610",
      publishedYear: 1994,
      genre: "Technology"
    },
    {
      title: "The Selfish Gene",
      author: "Richard Dawkins",
      isbn: "9780198788607",
      publishedYear: 1976,
      genre: "Science"
    },
    {
      title: "A Brief History of Time",
      author: "Stephen Hawking",
      isbn: "9780553380163",
      publishedYear: 1988,
      genre: "Science"
    },
    {
      title: "Cosmos",
      author: "Carl Sagan",
      isbn: "9780345539434",
      publishedYear: 1980,
      genre: "Science"
    },
    {
      title: "The Origin of Species",
      author: "Charles Darwin",
      isbn: "9781509827695",
      publishedYear: 1859,
      genre: "Science"
    },
    {
      title: "Things Fall Apart",
      author: "Chinua Achebe",
      isbn: "9780385474542",
      publishedYear: 1958,
      genre: "Fiction"
    },
    {
      title: "1984",
      author: "George Orwell",
      isbn: "9780451524935",
      publishedYear: 1949,
      genre: "Fiction"
    },
    {
      title: "The Great Gatsby",
      author: "F. Scott Fitzgerald",
      isbn: "9780743273565",
      publishedYear: 1925,
      genre: "Fiction"
    },
    {
      title: "To Kill a Mockingbird",
      author: "Harper Lee",
      isbn: "9780061120084",
      publishedYear: 1960,
      genre: "Fiction"
    },
    {
      title: "The Art of War",
      author: "Sun Tzu",
      isbn: "9781590302255",
      publishedYear: -500,
      genre: "History"
    },
    {
      title: "Sapiens",
      author: "Yuval Noah Harari",
      isbn: "9780062316097",
      publishedYear: 2011,
      genre: "History"
    },
    {
      title: "The Diary of a Young Girl",
      author: "Anne Frank",
      isbn: "9780553296983",
      publishedYear: 1947,
      genre: "History"
    },
    {
      title: "Long Walk to Freedom",
      author: "Nelson Mandela",
      isbn: "9780316548182",
      publishedYear: 1994,
      genre: "History"
    }
  ];

  // Insert books using their ISBN as a unique identifier
  for (const book of books) {
    const { genre, ...bookData } = book;

    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {
        ...bookData,
        genreId: genreMap[genre]
      },
      create: {
        ...bookData,
        genreId: genreMap[genre]
      }
    });
  }

  console.log("Seeding completed successfully!");
  console.log(`Genres inserted or updated: ${genres.length}`);
  console.log(`Books inserted or updated: ${books.length}`);
}

main()
  .catch((error) => {
    console.error("Error while seeding database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
