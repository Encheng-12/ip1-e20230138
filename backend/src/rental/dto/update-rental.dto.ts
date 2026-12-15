import { IsIn } from 'class-validator';

export class UpdateRentalDto {
  @IsIn(['APPROVED', 'REJECTED'])
  status: 'APPROVED' | 'REJECTED';
}
