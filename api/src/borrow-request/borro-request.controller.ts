
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { BorrowRequestsService } from "./borrow-requests.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestDto } from "./dto/update-borrow-request.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { Role } from "@prisma/client";

interface AuthenticatedRequest extends Request {
  user: {
    sub: string;
    email: string;
    role: Role;
  };
}

@Controller("borrow-requests")
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(req.user.sub, dto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  @Patch(":id")
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  update(
    @Param("id") id: string,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.update(id, dto);
  }
}
