import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async create(dto: CreateUserDto) {
    return this.prisma.user.create({
      data: { ...dto, password: await bcrypt.hash(dto.password, 12) },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
  }

  async update(id: number, dto: UpdateUserDto) {
    await this.findOne(id);
    return this.prisma.user.update({
      where: { id },
      data: dto,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    const linked =
      (await this.prisma.room.count({ where: { landlordId: id } })) +
      (await this.prisma.rental.count({ where: { tenantId: id } })) +
      (await this.prisma.issue.count({ where: { tenantId: id } }));
    if (linked > 0) throw new ConflictException(`User ${id} has linked records`);
    await this.prisma.user.delete({ where: { id } });
  }
}
