import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cron } from '@nestjs/schedule';
import { MinioService } from '../minio/minio.service';
import { User } from '../../models/user.schema';
import { Ads } from '../../models/ads.schema';
import { Company } from '../../models/company.schema';
import { CertificateSettings } from '../../models/certificate-settings.schema';

interface ImageFieldConfig {
  model: any;
  fields: string[];
  description: string;
}

@Injectable()
export class CleanupService {
  private readonly logger = new Logger(CleanupService.name);

  private readonly imageFields: ImageFieldConfig[] = [
    {
      model: 'User',
      fields: ['cvFile', 'profileUrl', 'certificates', 'diplomas', 'portfolio'],
      description: 'User profile images and documents',
    },
    {
      model: 'Ads',
      fields: ['imageUrl'],
      description: 'Advertisement images',
    },
    {
      model: 'Company',
      fields: ['logo'],
      description: 'Company images',
    },
    {
      model: 'CertificateSettings',
      fields: ['trainingPdfUrls', 'exampleCertificateImages'],
      description: 'Certificate training PDFs and example images',
    },
  ];

  private isArrayField(modelName: string, fieldName: string): boolean {
    const arrayFields = {
      User: ['certificates', 'diplomas', 'portfolio'],
      Ads: [],
      Company: [],
      CertificateSettings: ['trainingPdfUrls', 'exampleCertificateImages'],
    };

    return arrayFields[modelName]?.includes(fieldName) || false;
  }

  constructor(
    private readonly minioService: MinioService,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Ads.name) private adsModel: Model<Ads>,
    @InjectModel(Company.name) private companyModel: Model<Company>,
    @InjectModel(CertificateSettings.name)
    private certificateSettingsModel: Model<CertificateSettings>,
  ) {}

  @Cron('0 2 * * *', {
    name: 'cleanup-orphaned-files',
    timeZone: 'Europe/Istanbul',
  })
  async scheduledCleanupOrphanedFiles(): Promise<void> {
    await this.cleanupOrphanedFiles();
  }

  async cleanupOrphanedFiles() {
    const startTime = Date.now();
    let totalFilesChecked = 0;
    let orphanedFilesFound = 0;
    let orphanedFilesDeleted = 0;
    let errors = 0;

    try {
      const allObjects = await this.minioService.listAllObjects();
      totalFilesChecked = allObjects.length;

      for (const objectName of allObjects) {
        try {
          const checkResult = await this.checkFileUsage(objectName);

          if (checkResult.isOrphaned) {
            orphanedFilesFound++;

            const isOldEnough = await this.isFileOldEnough(objectName);

            if (isOldEnough) {
              await this.minioService.removeObject(objectName);
              orphanedFilesDeleted++;
              this.logger.warn(`Deleted orphaned file: ${objectName}`);
            }
          }
        } catch (error) {
          errors++;
          this.logger.error(
            `Error processing file ${objectName}: ${error.message}`,
          );
        }
      }

      const duration = Date.now() - startTime;

      this.logger.log(
        `Cleanup completed in ${duration}ms. ` +
          `Files checked: ${totalFilesChecked}, ` +
          `Orphaned found: ${orphanedFilesFound}, ` +
          `Successfully deleted: ${orphanedFilesDeleted}, ` +
          `Errors: ${errors}`,
      );
    } catch (error) {
      this.logger.error(
        `Error during orphaned files cleanup: ${error.message}`,
      );
      throw error;
    }
  }

  // Dosyanın kullanılıp kullanılmadığını kontrol et
  private async checkFileUsage(objectName: string): Promise<{
    isOrphaned: boolean;
    usedBy: string[];
  }> {
    const fileUrl = this.minioService.generateUrl(objectName);
    const usedBy: string[] = [];

    try {
      for (const config of this.imageFields) {
        const model = this.getModelByName(config.model);

        if (!model) {
          continue;
        }

        for (const field of config.fields) {
          // Array fieldlar için özel kontrol
          const isArrayField = this.isArrayField(config.model, field);

          let query;
          if (isArrayField) {
            // Array fieldlar için: dosya array içinde var mı?
            query = {
              $or: [
                { [field]: { $in: [fileUrl, objectName] } },
                {
                  [field]: {
                    $elemMatch: { $regex: objectName, $options: 'i' },
                  },
                },
              ],
            };
          } else {
            // Normal fieldlar için mevcut kontrol
            query = {
              $or: [
                { [field]: fileUrl },
                { [field]: objectName },
                { [field]: { $regex: objectName, $options: 'i' } },
              ],
            };
          }

          const document = await model.findOne(query).lean();

          if (document) {
            usedBy.push(`${config.model}.${field}`);
          }
        }
      }

      return {
        isOrphaned: usedBy.length === 0,
        usedBy,
      };
    } catch (error) {
      this.logger.error(`Error checking file usage: ${error.message}`);
      return {
        isOrphaned: false,
        usedBy: ['error-during-check'],
      };
    }
  }

  private getModelByName(modelName: string): Model<any> | null {
    switch (modelName) {
      case 'User':
        return this.userModel;
      case 'Ads':
        return this.adsModel;
      case 'Company':
        return this.companyModel;
      case 'CertificateSettings':
        return this.certificateSettingsModel;
      default:
        return null;
    }
  }

  private async isFileOldEnough(objectName: string): Promise<boolean> {
    try {
      const objectStat = await this.minioService.getObjectStat(objectName);
      const fileAge = Date.now() - objectStat.lastModified.getTime();
      const oneDayInMs = 24 * 60 * 60 * 1000;

      return fileAge >= oneDayInMs;
    } catch (error) {
      this.logger.error(`Error checking file age: ${error.message}`);
      return false;
    }
  }

  // Belirli bir modeldeki orphaned dosyaları kontrol et
  async checkModelOrphanedFiles(modelName: string): Promise<any> {
    const config = this.imageFields.find((c) => c.model === modelName);

    if (!config) {
      throw new Error(`Model configuration not found: ${modelName}`);
    }

    const model = this.getModelByName(modelName);
    if (!model) {
      throw new Error(`Model not found: ${modelName}`);
    }

    const allObjects = await this.minioService.listAllObjects();
    const orphanedFiles: string[] = [];
    const usedFiles: string[] = [];

    for (const objectName of allObjects) {
      const fileUrl = this.minioService.generateUrl(objectName);
      let isUsed = false;

      for (const field of config.fields) {
        const isArrayField = this.isArrayField(modelName, field);

        let query;
        if (isArrayField) {
          query = {
            $or: [
              { [field]: { $in: [fileUrl, objectName] } },
              {
                [field]: {
                  $elemMatch: { $regex: objectName, $options: 'i' },
                },
              },
            ],
          };
        } else {
          query = {
            $or: [{ [field]: fileUrl }, { [field]: objectName }],
          };
        }

        const document = await model.findOne(query).lean();

        if (document) {
          isUsed = true;
          usedFiles.push(objectName);
          break;
        }
      }

      if (!isUsed) {
        orphanedFiles.push(objectName);
      }
    }

    return {
      model: modelName,
      description: config.description,
      fields: config.fields,
      totalFiles: allObjects.length,
      usedFiles: usedFiles.length,
      orphanedFiles: orphanedFiles.length,
      orphanedList: orphanedFiles.slice(0, 10),
    };
  }
}
