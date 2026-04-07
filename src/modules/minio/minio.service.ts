import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectMinio } from './minio.decorator';
import * as Minio from 'minio';

@Injectable()
export class MinioService {
  private readonly logger = new Logger(MinioService.name);
  private readonly bucketName: string;
  private readonly minioEndpoint: string;

  constructor(
    @InjectMinio() private readonly minioClient: Minio.Client,
    private readonly configService: ConfigService,
  ) {
    this.bucketName = this.configService.get<string>('MINIO_BUCKET');
    this.minioEndpoint = this.configService.get<string>('MINIO_ENDPOINT');
  }

  async uploadBuffer(buffer: Buffer, objectName: string, metaData?: any) {
    try {
      this.logger.warn(
        `Uploading buffer to MinIO: ${objectName}, Size: ${buffer.length} bytes - Metadata: ${JSON.stringify(metaData)}`,
      );

      await this.minioClient.putObject(
        this.bucketName,
        objectName,
        buffer,
        metaData || {},
      );

      return this.generateUrl(objectName);
    } catch (error) {
      this.logger.error(`Error uploading buffer to MinIO: ${error.message}`);
      throw error;
    }
  }

  async removeObject(objectName: string): Promise<void> {
    try {
      await this.minioClient.removeObject(this.bucketName, objectName);
    } catch (error) {
      this.logger.error(`Error removing object: ${error.message}`);
      throw error;
    }
  }

  async removeObjectByUrl(url: string): Promise<void> {
    try {
      const objectName = this.extractObjectNameFromUrl(url);

      if (!objectName) {
        throw new Error('Invalid URL or object name could not be extracted');
      }

      this.logger.warn(
        `Removing object from MinIO by URL: ${url}, Object name: ${objectName}`,
      );

      await this.minioClient.removeObject(this.bucketName, objectName);

      this.logger.log(`Successfully removed object: ${objectName}`);
    } catch (error) {
      this.logger.error(`Error removing object by URL: ${error.message}`);
      throw error;
    }
  }

  private extractObjectNameFromUrl(url: string): string | null {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');

      if (pathParts.length < 3) {
        return null;
      }

      const bucketFromUrl = pathParts[1];

      if (bucketFromUrl !== this.bucketName) {
        this.logger.warn(
          `Bucket mismatch. Expected: ${this.bucketName}, Got: ${bucketFromUrl}`,
        );
        return null;
      }

      const objectName = pathParts.slice(2).join('/');

      return objectName || null;
    } catch (error) {
      this.logger.error(
        `Error extracting object name from URL: ${error.message}`,
      );
      return null;
    }
  }

  async checkObjectExists(objectName: string): Promise<boolean> {
    try {
      await this.minioClient.statObject(this.bucketName, objectName);
      return true;
    } catch (error) {
      if (error.code === 'NotFound') {
        return false;
      }
      this.logger.error(`Error checking object existence: ${error.message}`);
      throw error;
    }
  }

  async checkObjectExistsByUrl(url: string): Promise<boolean> {
    try {
      const objectName = this.extractObjectNameFromUrl(url);

      if (!objectName) {
        return false;
      }

      return await this.checkObjectExists(objectName);
    } catch (error) {
      this.logger.error(
        `Error checking object existence by URL: ${error.message}`,
      );
      return false;
    }
  }

  async listAllObjects(): Promise<string[]> {
    return new Promise((resolve, reject) => {
      const objects: string[] = [];
      const stream = this.minioClient.listObjects(this.bucketName, '', true);

      stream.on('data', (obj) => {
        if (obj.name) {
          objects.push(obj.name);
        }
      });

      stream.on('error', (err) => {
        this.logger.error(`Error listing objects: ${err.message}`);
        reject(err);
      });

      stream.on('end', () => {
        resolve(objects);
      });
    });
  }

  async getObjectStat(objectName: string) {
    try {
      return await this.minioClient.statObject(this.bucketName, objectName);
    } catch (error) {
      this.logger.error(`Error getting object stat: ${error.message}`);
      throw error;
    }
  }

  generateUrl(objectName: string): string {
    return `/uploads/${objectName}`;
  }
}
