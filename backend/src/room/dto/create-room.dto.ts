import { IsBoolean, IsNumber, IsOptional, IsPositive, IsString, Length, Max } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  @Length(3, 80)
  title: string;

  @IsString()
  @Length(3, 200)
  address: string;

  @IsNumber()
  @IsPositive()
  @Max(10000)
  monthlyPrice: number;

  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}