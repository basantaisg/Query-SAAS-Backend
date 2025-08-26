import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { FilesService } from './files.service';
import { CurrentUser } from 'src/common/current-user.decorator';

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload')
  @UseGuards(AuthGuard('jwt')) // <-- ensure req.user is populated
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: { id?: string },
  ) {
    if (!user || !user.id) {
      throw new BadRequestException('Authenticated user not found.');
    }
    if (!file) {
      throw new BadRequestException('File is required.');
    }
    return this.filesService.saveFile(file, user.id);
  }
}
