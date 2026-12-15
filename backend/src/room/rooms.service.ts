import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { Room } from './room.entity';

@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(minPrice?: number, maxPrice?: number, onlyAvailable = false) {
    return this.prisma.room.findMany({
      where: {
        monthlyPrice: {
          ...(minPrice === undefined ? {} : { gte: minPrice }),
          ...(maxPrice === undefined ? {} : { lte: maxPrice }),
        },
        ...(onlyAvailable ? { isAvailable: true } : {}),
      },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number): Promise<Room> {
    const room = await this.prisma.room.findUnique({ where: { id } });
    if (!room) throw new NotFoundException(`Room ${id} not found`);
    return room;
  }

  create(dto: CreateRoomDto, landlordId: number) {
    return this.prisma.room.create({
      data: {
        title: dto.title,
        address: dto.address,
        monthlyPrice: dto.monthlyPrice,
        ...(dto.isAvailable === undefined ? {} : { isAvailable: dto.isAvailable }),
        landlordId,
      },
    });
  }

  async update(id: number, dto: UpdateRoomDto, landlordId: number) {
    await this.findOwned(id, landlordId);
    return this.prisma.room.update({ where: { id }, data: dto });
  }

  async remove(id: number, landlordId: number): Promise<void> {
    await this.findOwned(id, landlordId);
    try {
      await this.prisma.room.delete({ where: { id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new ConflictException(`Room ${id} has linked rental or issue records`);
      }
      throw error;
    }
  }

  private async findOwned(id: number, landlordId: number) {
    const room = await this.prisma.room.findFirst({ where: { id, landlordId } });
    if (!room) throw new NotFoundException(`Room ${id} not found`);
    return room;
  }
}