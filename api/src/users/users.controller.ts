
import {
  Controller,
  Get,
  UseGuards,
  Req
} from "@nestjs/common";

import { Request } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("users")
export class UsersController {
  @Get("profile")
  @UseGuards(JwtAuthGuard)
  getProfile(@Req() req: Request) {
    return {
      message: "Authenticated user profile",
      user: req.user
    };
  }
}
