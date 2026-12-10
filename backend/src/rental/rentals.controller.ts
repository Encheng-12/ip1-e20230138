import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CreateRentalDto } from './dto/create-rental.dto';
import { UpdateRentalDto } from './dto/update-rental.dto';

@Controller('rentals')
export class RentalsController {
  private rentals: Array<{ id: number; roomId: number; tenantId: number; status: 'PENDING' | 'APPROVED' | 'REJECTED'; createdAt: string }> = [];
  private nextId = 1;

  @Get()
  findAll() {
    return this.rentals;
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    const rental = this.rentals.find((item) => item.id === id);
    if (!rental) throw new NotFoundException(`Rental ${id} not found`);
    return rental;
  }

  @Post()
  create(@Body() dto: CreateRentalDto) {
    const rental = { id: this.nextId++, roomId: dto.roomId, tenantId: 2, status: 'PENDING' as const, createdAt: new Date().toISOString() };
    this.rentals.push(rental);
    return rental;
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRentalDto) {
    const rental = this.findOne(id);
    rental.status = dto.status;
    return rental;
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    const rental = this.findOne(id);
    this.rentals = this.rentals.filter((item) => item.id !== rental.id);
  }
}
