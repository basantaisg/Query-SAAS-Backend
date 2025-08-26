import { Controller, Param, Post, Req, UseGuards } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('process/:fileId')
  async processFile(@Param('fileId') fileId: string, @Req() req: any) {
    const userId = req.user.userId;
    return this.documentsService.processFile(fileId, userId);
  }
}
