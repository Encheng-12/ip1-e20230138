import { Body, ConflictException, Controller, Delete, Get, HttpCode, NotFoundException, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';

@Controller('invoices')
export class InvoicesController {
  private invoices: Array<{ id: number; rentalId: number; month: string; rent: number; utilities: number; status: 'UNPAID' | 'PAID' | 'OVERDUE' }> = [];
  private nextId = 1;

  @Get()
  findAll() {
    return this.invoices;
  }

  @Post()
  create(@Body() dto: CreateInvoiceDto) {
    if (this.invoices.some((item) => item.rentalId === dto.rentalId && item.month === dto.month)) {
      throw new ConflictException('Invoice already exists for this rental and month');
    }
    const invoice = { id: this.nextId++, rentalId: dto.rentalId, month: dto.month, rent: dto.rent, utilities: dto.utilities ?? 0, status: 'UNPAID' as const };
    this.invoices.push(invoice);
    return invoice;
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    const invoice = this.invoices.find((item) => item.id === id);
    if (!invoice) throw new NotFoundException(`Invoice ${id} not found`);
    return invoice;
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateInvoiceDto) {
    const invoice = this.findOne(id);
    invoice.status = dto.status;
    return invoice;
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    const invoice = this.findOne(id);
    this.invoices = this.invoices.filter((item) => item.id !== invoice.id);
  }
}
