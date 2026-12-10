import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { Room } from './room.entity';

@Injectable()
export class RoomsService {
  private rooms: Room[] = [
    { id: 1, title: 'Room B-204', address: '12 Street 310, Phnom Penh', monthlyPrice: 180, isAvailable: false, landlordId: 1 },
    { id: 2, title: 'Room C-101', address: '8 Street 51, Phnom Penh', monthlyPrice: 200, isAvailable: true, landlordId: 1 },
  ];
  private nextId = 3;

  findAll(minPrice?: number, maxPrice?: number, onlyAvailable = false) {
    return this.rooms.filter((room) =>
      (minPrice === undefined || room.monthlyPrice >= minPrice) &&
      (maxPrice === undefined || room.monthlyPrice <= maxPrice) &&
      (!onlyAvailable || room.isAvailable),
    );
  }

  findOne(id: number): Room {
    const room = this.rooms.find((item) => item.id === id);
    if (!room) throw new NotFoundException(`Room ${id} not found`);
    return room;
  }

  create(dto: CreateRoomDto): Room {
    const room = { id: this.nextId++, isAvailable: true, landlordId: 1, ...dto };
    this.rooms.push(room);
    return room;
  }

  update(id: number, dto: UpdateRoomDto): Room {
    const room = this.findOne(id);
    Object.assign(room, dto);
    return room;
  }

  remove(id: number): void {
    const room = this.findOne(id);
    this.rooms = this.rooms.filter((item) => item.id !== room.id);
  }
}