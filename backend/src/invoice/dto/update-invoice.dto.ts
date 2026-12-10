import { IsIn } from 'class-validator';

export class UpdateInvoiceDto {
  @IsIn(['UNPAID', 'PAID', 'OVERDUE'])
  status: 'UNPAID' | 'PAID' | 'OVERDUE';
}
