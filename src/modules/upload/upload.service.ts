import { Injectable, Logger } from '@nestjs/common';

import { MinioService } from './../minio/minio.service';
import { randomBytes } from 'crypto';
@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor(private readonly minioService: MinioService) {}

  async uploadFile(file: Express.Multer.File) {
    try {
      const cleanOriginalName = file.originalname
        .replace(/\s+/g, '_')
        .replace(/[^a-zA-Z0-9._-]/g, '');

      const filename = `${randomBytes(16).toString('hex')}-${cleanOriginalName}`;

      const url = await this.minioService.uploadBuffer(file.buffer, filename, {
        'Content-Type': file.mimetype,
      });

      return {
        filename,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        url,
      };
    } catch (error) {
      this.logger.error(`Error uploading file: ${error.message}`);
      throw error;
    }
  }
}
