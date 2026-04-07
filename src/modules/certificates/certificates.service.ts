import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateCertificateDto, UpdateCertificateDto } from 'src/dtos';
import { ResourceService } from 'src/services/resource.service';
import { CustomLoggerService } from 'src/common/services/logger.service';
import { Certificates } from 'src/models/certificates.schema';
import { certificateEnrollment } from 'src/models/certificateEnrollment.schema';

@Injectable()
export class CertificatesService extends ResourceService<
  Certificates,
  CreateCertificateDto,
  UpdateCertificateDto
> {
  private readonly logger = new CustomLoggerService('CertificatesService');

  constructor(
    @InjectModel(Certificates.name)
    private certificatesModel: Model<Certificates>,
    @InjectModel(certificateEnrollment.name)
    private certificateEnrollmentModel: Model<certificateEnrollment>,
  ) {
    super(certificatesModel);
  }

  async paginate(page: number = 1, limit: number = 10) {
    const startTime = Date.now();
    this.logger.debug(
      `Paginating certificates - Page: ${page}, Limit: ${limit}`,
    );

    try {
      const skip = (page - 1) * limit;
      const query = { isDeleted: false };

      const total = await this.certificatesModel.countDocuments(query);
      const data = await this.certificatesModel
        .find(query)
        .skip(skip)
        .limit(limit)
        .exec();

      this.logger.logDatabaseOperation(
        'find',
        'certificates',
        Date.now() - startTime,
        'CertificatesService',
        { page, limit },
      );

      return {
        data,
        totalPages: Math.ceil(total / limit),
        totalCount: total,
        currentPage: page,
      };
    } catch (error) {
      this.logger.logError(error, undefined, 'CertificatesService', {
        page,
        limit,
      });
      throw error;
    }
  }

  async delete(id: string): Promise<{ message: string }> {
    const startTime = Date.now();
    this.logger.debug(`Soft deleting certificate: ${id}`);

    try {
      await this.certificatesModel
        .findByIdAndUpdate(id, { isDeleted: true }, { new: true })
        .exec();

      this.logger.logDatabaseOperation(
        'update',
        'certificates',
        Date.now() - startTime,
        'CertificatesService',
        { id },
      );

      return { message: 'Certificate deleted successfully' };
    } catch (error) {
      this.logger.logError(error, undefined, 'CertificatesService', { id });
      throw error;
    }
  }

  async findMyCertificates(
    userId: string,
    options: { page?: number; limit?: number } = {},
  ) {
    const startTime = Date.now();
    this.logger.debug(`Finding certificates for user: ${userId}`);

    const query = {
      userId,
    };

    try {
      const { page = 1, limit = 10 } = options;
      const skip = (page - 1) * limit;

      const total = await this.certificateEnrollmentModel.countDocuments(query);

      const enrollments = await this.certificateEnrollmentModel
        .find(query)
        .populate('certificateId')
        .skip(skip)
        .limit(limit)
        .exec();

      const certificates = enrollments.map(
        (enrollment) => enrollment.certificateId,
      );

      this.logger.logDatabaseOperation(
        'find',
        'certificates',
        Date.now() - startTime,
        'CertificatesService',
        { userId, page, limit },
      );

      return {
        data: certificates,
        totalPages: Math.ceil(total / limit),
        totalCount: total,
        currentPage: page,
      };
    } catch (error) {
      this.logger.logError(error, undefined, 'CertificatesService', { userId });
      throw error;
    }
  }
}
