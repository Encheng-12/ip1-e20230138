import { IsInt, IsNumber, IsOptional, IsPositive, Matches, Min } from 'class-validator';

export class CreateInvoiceDto {
  @IsInt()
  @IsPositive()
  rentalId: number;

  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'month must use YYYY-MM format' })
  month: string;

  @IsNumber()
  @IsPositive()
  rent: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  utilities?: number;
}
