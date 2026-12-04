
import { Module } from "@nestjs/common";
import { BorrowRequestsModule } from "./borrow-requests/borrow-requests.module";
import { BookingsModule } from "./bookings/bookings.module";

// Keep your existing imports here.

@Module({
  imports: [
    // Keep your existing modules here.
    BorrowRequestsModule,
    BookingsModule,
  ],
})
export class AppModule {}
