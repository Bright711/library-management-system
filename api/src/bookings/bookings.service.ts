
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { BookingStatus } from "@prisma/client";

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  private combineDateAndTime(date: string, time: string): Date {
    const result = new Date(`${date}T${time}:00`);

    if (Number.isNaN(result.getTime())) {
      throw new BadRequestException("Invalid booking date or time.");
    }

    return result;
  }

  async create(userId: string, dto: CreateBookingDto) {
    const startTime = this.combineDateAndTime(
      dto.date,
      dto.startTime,
    );

    const endTime = this.combineDateAndTime(
      dto.date,
      dto.endTime,
    );

    if (endTime <= startTime) {
      throw new BadRequestException(
        "End time must be later than start time.",
      );
    }

    const bookingDate = new Date(`${dto.date}T00:00:00`);

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space || !space.isActive) {
      throw new NotFoundException(
        "The selected space does not exist or is unavailable.",
      );
    }

    // Check whether another active booking overlaps this period.
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: bookingDate,
        status: {
          in: [
            BookingStatus.PENDING,
            BookingStatus.CONFIRMED,
          ],
        },
        startTime: {
          lt: endTime,
        },
        endTime: {
          gt: startTime,
        },
      },
    });

    if (conflict) {
      throw new ConflictException(
        "This space is already booked for the selected time.",
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: bookingDate,
        startTime,
        endTime,
        status: BookingStatus.PENDING,
      },
      include: {
        space: true,
        user: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: {
          select: {
            id: true,
            email: true,
          },
        },
      },
      orderBy: [
        { date: "asc" },
        { startTime: "asc" },
      ],
    });
  }
}
