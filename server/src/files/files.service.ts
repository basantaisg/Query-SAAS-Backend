import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FilesService {
  constructor(private readonly prismaService: PrismaService) {}

  async saveFile(file: Express.Multer.File, userId: string) {
    if (!userId) throw new BadRequestException('userId is required');

    try {
      return await this.prismaService.file.create({
        data: {
          filename: file.originalname,
          mimetype: file.mimetype,
          path: file.path,
          size: file.size,
          // connect via relation instead of passing undefined scalar
          user: {
            connect: { id: userId },
          },
        },
      });
    } catch (err) {
      // Helpful for debugging, but don't leak raw errors in prod
      console.error('Prisma create error:', err);
      throw new InternalServerErrorException('Failed to save file.');
    }
  }
}
