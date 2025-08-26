import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as fs from 'fs/promises';
import * as path from 'path';
import pdfParse from 'pdf-parse';
import { Document, File, DocumentChunk } from '../../generated/prisma/client';
import * as mammoth from 'mammoth';
import { v4 as uuidv4 } from 'uuid';
@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) {}

  // Main function: process file into document + chunks
  async processFile(fileId: string, userId: string) {
    // 1️⃣ Fetch file from DB
    const file = await this.prisma.file.findUnique({ where: { id: fileId } });
    if (!file) throw new NotFoundException('File not found');
    if (file.userId !== userId) throw new NotFoundException('Unauthorized');

    // 2️⃣ Read file from storage
    const filePath = path.resolve(file.path);
    const ext = path.extname(file.filename).toLowerCase();
    let text = '';

    if (ext === '.pdf') {
      const data = await fs.readFile(filePath);
      const pdf = await pdfParse(data);
      text = pdf.text;
    } else if (ext === '.docx') {
      const buffer = await fs.readFile(filePath);
      const result = await mammoth.extractRawText({ buffer });
      text = result.value; // extracted plain text
    } else if (ext === '.txt') {
      text = await fs.readFile(filePath, 'utf-8');
    } else {
      throw new Error('Unsupported file type');
    }

    // 3️⃣ Save Document row
    const document = await this.prisma.document.create({
      data: {
        fileId: file.id,
        userId: userId,
        text,
        status: 'processed',
      },
    });

    // 4️⃣ Chunk text (simple paragraph split)
    const paragraphs = text.split('\n\n');
    const chunks: any = [];
    let chunkIndex = 0;

    for (let i = 0; i < paragraphs.length; i += 3) {
      chunks.push({
        chunkIndex: chunkIndex++,
        chunkText: paragraphs.slice(i, i + 3).join('\n\n'),
        documentId: document.id,
      });
    }

    // 5️⃣ Save chunks in DB
    for (const chunk of chunks) {
      await this.prisma.documentChunk.create({ data: chunk });
    }

    return {
      documentId: document.id,
      totalChunks: chunks.length,
      status: document.status,
    };
  }
}
