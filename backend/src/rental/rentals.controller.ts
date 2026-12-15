import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { CurrentUser, Roles } from '../auth/auth.decorator';
import type { AuthenticatedUser } from '../auth/auth.decorator';
import { JwtAuthGuard, RolesGuard } from '../auth/auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRentalDto } from './dto/create-rental.dto';
import { UpdateRentalDto } from './dto/update-rental.dto';

@Controller('rentals')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RentalsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Roles(UserRole.TENANT, UserRole.LANDLORD)
  findAll(@CurrentUser() user: AuthenticatedUser) {
    const where =
      user.role === UserRole.TENANT
        ? { tenantId: user.sub }
        : { room: { landlordId: user.sub } };
    return this.prisma.rental.findMany({
      where,
      include: {
        room: true,
        tenant: { select: { id: true, name: true, email: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get(':id')
  @Roles(UserRole.TENANT, UserRole.LANDLORD)
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const rental = await this.prisma.rental.findFirst({
      where:
        user.role === UserRole.TENANT
          ? { id, tenantId: user.sub }
          : { id, room: { landlordId: user.sub } },
      include: { room: true },
    });
    if (!rental) throw new NotFoundException(`Rental ${id} not found`);
    return rental;
  }

  @Post()
  @Roles(UserRole.TENANT)
  async create(@Body() dto: CreateRentalDto, @CurrentUser() user: AuthenticatedUser) {
    const room = await this.prisma.room.findUnique({ where: { id: dto.roomId } });
    if (!room) throw new NotFoundException(`Room ${dto.roomId} not found`);
    if (!room.isAvailable) throw new ConflictException('Room is not available');
    return this.prisma.rental.create({
      data: { roomId: room.id, tenantId: user.sub },
      include: { room: true },
    });
  }

  @Patch(':id')
  @Roles(UserRole.LANDLORD)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRentalDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const rental = await this.prisma.rental.findFirst({
      where: { id, room: { landlordId: user.sub } },
      include: { room: true },
    });
    if (!rental) throw new NotFoundException(`Rental ${id} not found`);
    if (rental.status !== 'PENDING') {
      throw new ConflictException('Only pending rental requests can be decided');
    }
    if (dto.status === 'APPROVED' && !rental.room.isAvailable) {
      throw new ConflictException('Room is no longer available');
    }
    const updated = await this.prisma.rental.update({
      where: { id },
      data: { status: dto.status },
      include: {
        room: true,
        tenant: { select: { id: true, name: true, email: true, role: true } },
      },
    });
    await this.prisma.room.update({
      where: { id: rental.roomId },
      data: { isAvailable: dto.status !== 'APPROVED' },
    });
    return updated;
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles(UserRole.LANDLORD)
  async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    const rental = await this.prisma.rental.findFirst({
      where: { id, room: { landlordId: user.sub } },
    });
    if (!rental) throw new NotFoundException(`Rental ${id} not found`);
    await this.prisma.rental.delete({ where: { id } });
  }
}
