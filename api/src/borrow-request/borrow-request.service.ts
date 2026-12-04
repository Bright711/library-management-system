
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestDto } from "./dto/update-borrow-request.dto";
import { BorrowStatus } from "@prisma/client";
import { calculateFine } from "./fine-calculator";

const FINE_RATE_PER_DAY = 20;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const uniqueBookIds = [...new Set(dto.bookIds)];

    const books = await this.prisma.book.findMany({
      where: {
        id: { in: uniqueBookIds },
      },
      select: { id: true },
    });

    if (books.length !== uniqueBookIds.length) {
      throw new BadRequestException(
        "One or more selected books do not exist.",
      );
    }

    return this.prisma.$transaction(async (tx) => {
      return tx.borrowRequest.create({
        data: {
          userId,
          status: BorrowStatus.PENDING,
          items: {
            create: uniqueBookIds.map((bookId) => ({
              bookId,
            })),
          },
        },
        include: {
          items: {
            include: {
              book: true,
            },
          },
          user: {
            select: {
              id: true,
              email: true,
            },
          },
        },
      });
    });
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
        items: {
          include: {
            book: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async findOne(id: string) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
        items: {
          include: {
            book: true,
          },
        },
      },
    });

    if (!request) {
      throw new NotFoundException("Borrow request not found.");
    }

    return request;
  }

  async update(id: string, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException("Borrow request not found.");
    }

    if (
      existing.status === BorrowStatus.RETURNED ||
      existing.status === BorrowStatus.REJECTED
    ) {
      throw new BadRequestException(
        "This borrow request is already closed.",
      );
    }

    const updateData: {
      status: BorrowStatus;
      dueDate?: Date;
      returnedAt?: Date;
      fineAmount?: number;
    } = {
      status: dto.status,
    };

    if (dto.dueDate) {
      updateData.dueDate = new Date(dto.dueDate);
    }

    if (dto.status === BorrowStatus.RETURNED) {
      const dueDate = dto.dueDate
        ? new Date(dto.dueDate)
        : existing.dueDate;

      if (!dueDate) {
        throw new BadRequestException(
          "A due date must be set before returning the books.",
        );
      }

      const returnDate = new Date();

      updateData.returnedAt = returnDate;
      updateData.fineAmount = calculateFine(
        dueDate,
        returnDate,
        FINE_RATE_PER_DAY,
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: updateData,
      include: {
        items: {
          include: {
            book: true,
          },
        },
        user: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });
  }
}
