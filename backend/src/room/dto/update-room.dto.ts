import { IsBoolean, IsNumber, IsOptional, IsPositive, IsString, Length, Max } from 'class-validator';

export class UpdateRoomDto {
  @IsOptional()
  @IsString()
  @Length(3, 80)
  title?: string;

  @IsOptional()
  @IsString()
  @Length(3, 200)
  address?: string;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Max(10000)
  monthlyPrice?: number;

  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}