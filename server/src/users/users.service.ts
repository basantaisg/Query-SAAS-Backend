import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcryptjs';
import { User } from './interfaces/user.interface';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(userDto: CreateUserDto): Promise<User> {
    const hashedPassword = await bcrypt.hash(userDto.password, 10);
    const user = await this.prismaService.user.create({
      data: {
        email: userDto.email,
        password: hashedPassword,
      },
    });

    return user;
  }

  async findAllUsers(): Promise<User[]> {
    return await this.prismaService.user.findMany();
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.prismaService.user.findUnique({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return await this.prismaService.user.findUnique({ where: { id } });
  }

  async updateUser(id: string, updateDto: UpdateUserDto): Promise<User> {
    return await this.prismaService.user.update({
      where: { id },
      data: updateDto,
    });
  }

  async deleteUser(id: string): Promise<{}> {
    await this.prismaService.user.delete({ where: { id } });
    return { message: 'User deleted successfully!' };
  }
}
