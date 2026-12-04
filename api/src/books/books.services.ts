
import {
  Injectable,
  NotFoundException,
  ConflictException
} from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";
import { CreateBookDto } from "./dto/create-book.dto";
import { UpdateBookDto } from "./dto/update-book.dto";
import { Prisma } from "@prisma/client";

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateBookDto) {
    try {
      return await this.prisma.book.create({
        data: {
          ...dto
        },
        include: {
          genre: true
        }
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError
      ) {
        if (error.code === "P2002") {
          throw new ConflictException("ISBN already exists");
        }

        if (error.code === "P2003") {
          throw new NotFoundException("Genre does not exist");
        }
      }

      throw error;
    }
  }

  async findAll(
    genreId?: number,
    search?: string,
    page = 1,
    limit = 10
  ) {
    const where: Prisma.BookWhereInput = {};

    if (genreId !== undefined) {
      where.genreId = genreId;
    }

    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
            mode: "insensitive"
          }
        },
        {
          author: {
            contains: search,
            mode: "insensitive"
          }
        }
      ];
    }

    const skip = (page - 1) * limit;

    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: {
          genre: true
        },
        orderBy: {
          title: "asc"
        }
      }),

      this.prisma.book.count({ where })
    ]);

    return {
      data: books,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        genre: true
      }
    });

    if (!book) {
      throw new NotFoundException("Book not found");
    }

    return book;
  }

  async update(id: number, dto: UpdateBookDto) {
    await this.findOne(id);

    try {
      return await this.prisma.book.update({
        where: { id },
        data: dto,
        include: {
          genre: true
        }
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError
      ) {
        if (error.code === "P2002") {
          throw new ConflictException("ISBN already exists");
        }

        if (error.code === "P2003") {
          throw new NotFoundException("Genre does not exist");
        }
      }

      throw error;
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.book.delete({
      where: { id }
    });
  }
}
