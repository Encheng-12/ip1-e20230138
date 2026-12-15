import { IsEmail, IsEnum, IsString, Length } from 'class-validator';
import { UserRole } from '@prisma/client';

export class CreateUserDto {
  @IsString()
  @Length(2, 60)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @Length(8, 64)
  password: string;

  @IsEnum(UserRole)
  role: UserRole;
}
