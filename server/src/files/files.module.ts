import { Module } from '@nestjs/common';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';
import { MulterModule } from '@nestjs/platform-express';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [
    MulterModule.register({
      dest: '../uploads',
    }),
    PrismaModule,
  ],
  controllers: [FilesController],
  providers: [FilesService],
})
export class FilesModule {}
