import { IsInt, IsPositive } from 'class-validator';

export class CreateRentalDto {
  @IsInt()
  @IsPositive()
  roomId: number;
}
