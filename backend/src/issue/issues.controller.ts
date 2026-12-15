import {
  Body,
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
import { CreateIssueDto } from './dto/create-issue.dto';
import { UpdateIssueDto } from './dto/update-issue.dto';

@Controller('issues')
@UseGuards(JwtAuthGuard, RolesGuard)
export class IssuesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Roles(UserRole.TENANT, UserRole.LANDLORD)
  findAll(@CurrentUser() user: AuthenticatedUser) {
    const where =
      user.role === UserRole.TENANT
        ? { tenantId: user.sub }
        : { room: { landlordId: user.sub } };
    return this.prisma.issue.findMany({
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
  async findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    const where =
      user.role === UserRole.TENANT
        ? { id, tenantId: user.sub }
        : { id, room: { landlordId: user.sub } };
    const issue = await this.prisma.issue.findFirst({
      where,
      include: { room: true },
    });
    if (!issue) throw new NotFoundException(`Issue ${id} not found`);
    return issue;
  }

  @Post()
  @Roles(UserRole.TENANT)
  async create(@Body() dto: CreateIssueDto, @CurrentUser() user: AuthenticatedUser) {
    const rental = await this.prisma.rental.findFirst({
      where: { tenantId: user.sub, roomId: dto.roomId, status: 'APPROVED' },
    });
    if (!rental) throw new NotFoundException('No active rental found for this room');
    return this.prisma.issue.create({
      data: {
        roomId: dto.roomId,
        title: dto.title,
        category: dto.category,
        description: dto.description,
        tenantId: user.sub,
      },
      include: { room: true },
    });
  }

  @Patch(':id')
  @Roles(UserRole.LANDLORD)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateIssueDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const issue = await this.prisma.issue.findFirst({
      where: { id, room: { landlordId: user.sub } },
    });
    if (!issue) throw new NotFoundException(`Issue ${id} not found`);
    return this.prisma.issue.update({ where: { id }, data: { status: dto.status } });
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles(UserRole.LANDLORD)
  async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    const issue = await this.prisma.issue.findFirst({
      where: { id, room: { landlordId: user.sub } },
    });
    if (!issue) throw new NotFoundException(`Issue ${id} not found`);
    await this.prisma.issue.delete({ where: { id } });
  }
}
