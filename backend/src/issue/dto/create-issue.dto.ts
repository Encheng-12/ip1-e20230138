import { IsIn, IsInt, IsPositive, IsString, Length } from 'class-validator';

export class CreateIssueDto {
  @IsInt()
  @IsPositive()
  roomId: number;

  @IsString()
  @Length(3, 80)
  title: string;

  @IsIn(['PLUMBING', 'ELECTRICAL', 'FURNITURE', 'OTHER'])
  category: 'PLUMBING' | 'ELECTRICAL' | 'FURNITURE' | 'OTHER';

  @IsString()
  @Length(5, 500)
  description: string;
}
