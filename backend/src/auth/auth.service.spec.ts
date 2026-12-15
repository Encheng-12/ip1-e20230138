import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const password = 'password123';
  const user = {
    id: 2,
    name: 'Demo Tenant',
    email: 'tenant@example.com',
    role: UserRole.TENANT,
    password: '',
    createdAt: new Date(),
  };
  const findUnique = jest.fn();
  const signAsync = jest.fn();
  const prisma = { user: { findUnique } } as unknown as PrismaService;
  const jwt = { signAsync } as unknown as JwtService;
  const service = new AuthService(prisma, jwt);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns a token and safe user details for valid credentials', async () => {
    findUnique.mockResolvedValue({
      ...user,
      password: await bcrypt.hash(password, 4),
    });
    signAsync.mockResolvedValue('signed-token');

    await expect(service.signIn(user.email, password)).resolves.toEqual({
      accessToken: 'signed-token',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
    expect(signAsync).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
  });

  it('rejects invalid credentials without signing a token', async () => {
    findUnique.mockResolvedValue(null);

    await expect(service.signIn(user.email, password)).rejects.toThrow(
      new UnauthorizedException('Email or password is incorrect'),
    );
    expect(signAsync).not.toHaveBeenCalled();
  });
});
