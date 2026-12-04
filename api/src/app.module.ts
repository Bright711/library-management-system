
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { PrismaService } from "./prisma/prisma.service";
import { AuthModule } from "./auth/auth.module";
import { BooksModule } from "./books/books.module";
import { GenresModule } from "./genres/genres.module";
import { UsersModule } from "./users/users.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    AuthModule,
    BooksModule,
    GenresModule,
    UsersModule
  ],
  providers: [PrismaService]
})
export class AppModule {}
