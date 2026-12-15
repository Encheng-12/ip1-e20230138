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
import { Prisma, UserRole } from '@prisma/client';
import { CurrentUser, Roles } from '../auth/auth.decorator';
import type { AuthenticatedUser } from '../auth/auth.decorator';
import { JwtAuthGuard, RolesGuard } from '../auth/auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';

@Controller('invoices')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InvoicesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Roles(UserRole.TENANT, UserRole.LANDLORD)
  findAll(@CurrentUser() user: AuthenticatedUser) {
    const where: Prisma.InvoiceWhereInput =
      user.role === UserRole.TENANT
        ? { rental: { tenantId: user.sub } }
        : { rental: { room: { landlordId: user.sub } } };
    return this.prisma.invoice.findMany({
      where,
      include: {
        rental: {
          include: {
            room: true,
            tenant: { select: { id: true, name: true, email: true, role: true } },
          },
        },
      },
      orderBy: [{ month: 'desc' }, { id: 'desc' }],
    });
  }

  @Post()
  @Roles(UserRole.LANDLORD)
  async create(@Body() dto: CreateInvoiceDto, @CurrentUser() user: AuthenticatedUser) {
    const rental = await this.prisma.rental.findFirst({
      where: {
        id: dto.rentalId,
        status: 'APPROVED',
        room: { landlordId: user.sub },
      },
    });
    if (!rental) throw new NotFoundException(`Approved rental ${dto.rentalId} not found`);
    try {
      return await this.prisma.invoice.create({
        data: {
          rentalId: dto.rentalId,
          month: dto.month,
          rent: dto.rent,
          utilities: dto.utilities ?? 0,
        },
        include: { rental: { include: { room: true } } },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Invoice already exists for this rental and month');
      }
      throw error;
    }
  }

  @Get(':id')
  @Roles(UserRole.TENANT, UserRole.LANDLORD)
  async findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    const invoice = await this.prisma.invoice.findFirst({
      where:
        user.role === UserRole.TENANT
          ? { id, rental: { tenantId: user.sub } }
          : { id, rental: { room: { landlordId: user.sub } } },
      include: { rental: { include: { room: true } } },
    });
    if (!invoice) throw new NotFoundException(`Invoice ${id} not found`);
    return invoice;
  }

  @Patch(':id')
  @Roles(UserRole.LANDLORD)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateInvoiceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    await this.findOwned(id, user.sub);
    return this.prisma.invoice.update({ where: { id }, data: { status: dto.status } });
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles(UserRole.LANDLORD)
  async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    await this.findOwned(id, user.sub);
    await this.prisma.invoice.delete({ where: { id } });
  }

  private async findOwned(id: number, landlordId: number) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, rental: { room: { landlordId } } },
    });
    if (!invoice) throw new NotFoundException(`Invoice ${id} not found`);
    return invoice;
  }
}
