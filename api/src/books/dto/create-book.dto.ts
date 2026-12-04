
import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsISBN,
  IsPositive,
  Min,
  MaxLength
} from "class-validator";

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  author: string;

  @IsString()
  @IsNotEmpty()
  @IsISBN()
  isbn: string;

  @IsInt()
  @Min(0)
  totalCopies: number;

  @IsInt()
  @IsPositive()
  genreId: number;
}
