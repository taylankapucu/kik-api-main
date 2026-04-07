import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { KikVideos } from '../../models/kik-videos.schema';
import { CreateKikVideoDto } from '../../dtos/create-kik-video.dto';
import { UpdateKikVideoDto } from '../../dtos/update-kik-video.dto';
import { ResourceService } from '../../services/resource.service';
import { CustomLoggerService } from '../../common/services/logger.service';

@Injectable()
export class KikVideosService extends ResourceService<
  KikVideos,
  CreateKikVideoDto,
  UpdateKikVideoDto
> {
  private readonly logger = new CustomLoggerService('KikVideosService');

  constructor(
    @InjectModel(KikVideos.name) private kikVideosModel: Model<KikVideos>,
  ) {
    super(kikVideosModel);
  }

  async findByCategory(
    category: string,
    sortBy: string = 'order',
    sortOrder: 'asc' | 'desc' = 'asc',
  ): Promise<KikVideos[]> {
    const startTime = Date.now();
    this.logger.debug(`Finding kik videos by category: ${category}`);

    try {
      const sortDirection = sortOrder === 'asc' ? 1 : -1;
      const videos = await this.kikVideosModel
        .find({ category })
        .sort({ [sortBy]: sortDirection })
        .exec();

      this.logger.logDatabaseOperation(
        'find',
        'kik-videos',
        Date.now() - startTime,
        'KikVideosService',
        { category },
      );

      return videos;
    } catch (error) {
      this.logger.logError(error, undefined, 'KikVideosService', { category });
      throw error;
    }
  }

  async findAllVideos(
    sortBy: string = 'order',
    sortOrder: 'asc' | 'desc' = 'asc',
  ): Promise<KikVideos[]> {
    const startTime = Date.now();
    this.logger.debug('Finding all kik videos');

    try {
      const sortDirection = sortOrder === 'asc' ? 1 : -1;
      const videos = await this.kikVideosModel
        .find()
        .sort({ [sortBy]: sortDirection })
        .exec();

      this.logger.logDatabaseOperation(
        'find',
        'kik-videos',
        Date.now() - startTime,
        'KikVideosService',
      );

      return videos;
    } catch (error) {
      this.logger.logError(error, undefined, 'KikVideosService');
      throw error;
    }
  }

  async getCategories(): Promise<string[]> {
    return await this.kikVideosModel.distinct('category').exec();
  }
}
