import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId, Types } from 'mongoose';
import { CreateJobDto } from 'src/dtos';
import { ResourceService } from 'src/services/resource.service';
import { CustomLoggerService } from 'src/common/services/logger.service';
import { Jobs } from 'src/models/jobs.schema';
import { User } from 'src/models/user.schema';
import { ApplicantStatus } from 'src/common/enums/applicant.enum';
import { MailService } from '../mail/mail.service';
import { newApplicationContent } from 'src/helpers/mail-html-contents';
import { CustomException } from 'src/common/exceptions/custom.exception';
import { IyzicoService } from '../iyzico/iyzico.service';

@Injectable()
export class JobsService extends ResourceService<
  Jobs,
  CreateJobDto,
  Partial<CreateJobDto>
> {
  private readonly logger = new CustomLoggerService('JobsService');

  constructor(
    @InjectModel(Jobs.name)
    private jobsModel: Model<Jobs>,
    @InjectModel(User.name)
    private userModel: Model<User>,
    private mailService: MailService,
    private iyzicoService: IyzicoService,
  ) {
    super(jobsModel);
  }

  async create(data: CreateJobDto, session?: any) {
    const currentActiveSubscriptions =
      await this.iyzicoService.getActiveSubscription(data.userId);

    if (
      !currentActiveSubscriptions ||
      currentActiveSubscriptions.plan === 'free_trial'
    ) {
      throw new CustomException(
        'Mevcut aboneliğiniz bu işlemi gerçekleştirmeye uygun değil',
        402,
      );
    }

    if (currentActiveSubscriptions.plan.includes('basic')) {
      const jobs = await this.jobsModel.find({
        userId: data.userId,
      });

      if (jobs.length >= 1) {
        throw new CustomException(
          'Maksimum 1 iş ilanı oluşturabilirsiniz',
          402,
        );
      }
    }

    return super.create(data, session);
  }

  async update(id: string, data: Partial<CreateJobDto>, session?: any) {
    const currentActiveSubscriptions =
      await this.iyzicoService.getActiveSubscription(data.userId);

    if (currentActiveSubscriptions?.plan.includes('basic')) {
      const jobs = await this.jobsModel.find({
        userId: data.userId,
      });

      if (jobs.length > 1) {
        throw new CustomException(
          'Maksimum 1 iş ilanı oluşturabilirsiniz',
          402,
        );
      }
    }

    return super.update(id, data, session);
  }

  async paginateWithUserApplicants(
    page: number = 1,
    limit: number = 10,
    query: any = {},
    userId: string,
  ) {
    try {
      const validatedPage = Math.max(page, 1);
      const validatedLimit = Math.max(limit, 1);
      const skip = (validatedPage - 1) * validatedLimit;

      const totalCount = await this.jobsModel.countDocuments(query);

      const data = await this.jobsModel.aggregate([
        { $match: query },
        {
          $addFields: {
            hasApplied: {
              $in: [{ $toObjectId: userId }, '$applicants.userId'],
            },
            userApplication: {
              $arrayElemAt: [
                {
                  $filter: {
                    input: '$applicants',
                    cond: { $eq: ['$$this.userId', { $toObjectId: userId }] },
                  },
                },
                0,
              ],
            },
            // Professions array'inden id'leri çıkar
            professionIds: {
              $map: {
                input: '$professions',
                as: 'profession',
                in: '$$profession.id',
              },
            },
          },
        },
        {
          $lookup: {
            from: 'users',
            localField: 'userId',
            foreignField: '_id',
            as: 'userDetails',
          },
        },
        {
          $unwind: {
            path: '$userDetails',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $lookup: {
            from: 'companies',
            localField: 'userDetails.companyId',
            foreignField: '_id',
            as: 'companyDetails',
          },
        },
        {
          $unwind: {
            path: '$companyDetails',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $lookup: {
            from: 'companyreviews',
            localField: 'companyDetails.recentReviews',
            foreignField: '_id',
            as: 'companyReviews',
            pipeline: [
              {
                $project: {
                  _id: 0,
                  fullName: 1,
                  comment: 1,
                  rating: 1,
                },
              },
            ],
          },
        },
        // Professions'ları id'lerinden populate et
        {
          $lookup: {
            from: 'professions', // collection name'ini kontrol et
            localField: 'professionIds',
            foreignField: '_id',
            as: 'populatedProfessions',
            pipeline: [
              {
                $project: {
                  _id: 1,
                  name: 1,
                  category: 1,
                  experienceLevel: 1,
                  // diğer profession field'ları
                },
              },
            ],
          },
        },
        {
          $sort: {
            hasApplied: 1,
            createdAt: -1,
          },
        },
        { $skip: skip },
        { $limit: validatedLimit },
        {
          $project: {
            _id: 1,
            title: 1,
            category: 1,
            workType: 1,
            urgency: 1,
            city: 1,
            district: 1,
            description: 1,
            requirements: 1,
            languages: 1,
            experience: 1,
            startDate: 1,
            endDate: 1,
            requiresWorkPermit: 1,
            acceptsNonTurkish: 1,
            isActive: 1,
            createdAt: 1,
            updatedAt: 1,
            hasApplied: 1,
            userApplication: 1,
            professions: '$populatedProfessions', // Populate edilmiş professions
            applicantCount: { $size: '$applicants' },
            company: {
              _id: '$companyDetails._id',
              name: '$companyDetails.name',
              logo: '$companyDetails.logo',
              sector: '$companyDetails.sector',
              size: '$companyDetails.size',
              website: '$companyDetails.website',
              averageRatings: '$companyDetails.averageRatings',
              ratingStats: '$companyDetails.ratingStats',
              recentReviews: '$companyReviews',
            },
          },
        },
      ]);

      const totalPages = Math.ceil(totalCount / validatedLimit);

      return {
        data,
        totalPages,
        currentPage: validatedPage,
        totalCount,
      };
    } catch (error) {
      throw new Error('Pagination error: ' + error.message);
    }
  }

  async apply(jobId: string, userId: ObjectId): Promise<Jobs> {
    this.logger.debug(`Applying to job: ${jobId} by user: ${userId}`);

    try {
      const job = await this.jobsModel.findById(jobId).exec();

      if (!job) {
        this.logger.warn(`Job not found: ${jobId}`);
        throw new CustomException('İş ilanı bulunamadı.', 404);
      }

      if (
        job.applicants.some(
          (applicant) => applicant.userId.toString() === userId.toString(),
        )
      ) {
        this.logger.warn(`User already applied to job: ${jobId}`);
        throw new CustomException('Bu iş ilanına zaten başvurdunuz.', 409);
      }

      const [applicantUser, employerUser] = await Promise.all([
        this.userModel
          .findById(userId)
          .select('firstName lastName email phone city')
          .exec(),
        this.userModel
          .findById(job.userId)
          .select('firstName lastName email emailNotifications')
          .exec(),
      ]);

      job.applicants.push({
        userId,
        appliedAt: new Date(),
        status: ApplicantStatus.APPLIED,
      });
      await job.save();

      if (employerUser?.emailNotifications?.newApplications) {
        try {
          const emailSubject = 'Yeni İş Başvurusu - ' + job.title;
          const emailContent = newApplicationContent({
            employerName: `${employerUser.firstName} ${employerUser.lastName}`,
            jobTitle: job.title,
            jobId: job._id.toString(),
            applicantName: `${applicantUser?.firstName} ${applicantUser?.lastName}`,
            applicantEmail: applicantUser?.email || '',
            applicantPhone: applicantUser?.phone,
            applicantCity: applicantUser?.city,
          });

          await this.mailService.sendEmail({
            to: employerUser.email,
            subject: emailSubject,
            html: emailContent,
          });

          this.logger.debug(
            `New application notification email sent to employer: ${employerUser.email}`,
          );
        } catch (emailError) {
          this.logger.logError(emailError, undefined, 'JobsService', {
            message: 'Failed to send new application notification email',
            employerEmail: employerUser.email,
            jobId,
            userId,
          });
        }
      }

      return job;
    } catch (error) {
      this.logger.logError(error, undefined, 'JobsService', { jobId, userId });
      throw error;
    }
  }

  async getJobApplicants(
    jobId: string,
    employerId: string,
    page: number = 1,
    limit: number = 10,
    status?: ApplicantStatus,
    search?: string,
  ) {
    this.logger.debug(
      `Getting applicants for job: ${jobId} by employer: ${employerId}`,
    );

    try {
      const validatedPage = Math.max(page, 1);
      const validatedLimit = Math.max(limit, 1);
      const skip = (validatedPage - 1) * validatedLimit;

      const jobObjectId = new Types.ObjectId(jobId);
      const employerObjectId = new Types.ObjectId(employerId);

      const job = await this.jobsModel
        .findOne({
          _id: jobObjectId,
          userId: employerObjectId,
        })
        .exec();

      if (!job) {
        this.logger.warn(`Job not found or not owned by employer: ${jobId}`);
        throw new Error(
          'Bu iş ilanı bulunamadı veya bu iş ilanına erişim izniniz yok.',
        );
      }

      if (!job.applicants || job.applicants.length === 0) {
        this.logger.debug(`No applicants found for job: ${jobId}`);
        return {
          data: [],
          totalPages: 0,
          currentPage: validatedPage,
          totalCount: 0,
          jobTitle: job.title,
        };
      }

      const pipeline: any[] = [
        { $match: { _id: jobObjectId } },
        { $unwind: '$applicants' },
      ];

      if (status) {
        pipeline.push({
          $match: { 'applicants.status': status },
        });
      }

      pipeline.push(
        {
          $lookup: {
            from: 'users',
            localField: 'applicants.userId',
            foreignField: '_id',
            as: 'applicantDetails',
          },
        },
        {
          $unwind: {
            path: '$applicantDetails',
            preserveNullAndEmptyArrays: false,
          },
        },
      );

      if (search) {
        pipeline.push({
          $match: {
            $or: [
              {
                'applicantDetails.firstName': {
                  $regex: search,
                  $options: 'i',
                },
              },
              {
                'applicantDetails.lastName': {
                  $regex: search,
                  $options: 'i',
                },
              },
              {
                'applicantDetails.phone': {
                  $regex: search,
                  $options: 'i',
                },
              },
              {
                'applicantDetails.email': {
                  $regex: search,
                  $options: 'i',
                },
              },
              {
                $expr: {
                  $regexMatch: {
                    input: {
                      $concat: [
                        '$applicantDetails.firstName',
                        ' ',
                        '$applicantDetails.lastName',
                      ],
                    },
                    regex: search,
                    options: 'i',
                  },
                },
              },
            ],
          },
        });
      }

      pipeline.push(
        {
          $lookup: {
            from: 'professions',
            localField: 'applicantDetails.professions',
            foreignField: '_id',
            as: 'professionDetails',
          },
        },
        {
          $sort: { 'applicants.appliedAt': -1 },
        },
        { $skip: skip },
        { $limit: validatedLimit },
        {
          $project: {
            _id: 0,
            applicationId: '$applicants._id',
            appliedAt: '$applicants.appliedAt',
            status: '$applicants.status',
            jobTitle: '$title',
            applicant: {
              id: '$applicantDetails._id',
              firstName: '$applicantDetails.firstName',
              lastName: '$applicantDetails.lastName',
              email: '$applicantDetails.email',
              phone: '$applicantDetails.phone',
              rating: '$applicantDetails.rating',
              profileUrl: '$applicantDetails.profileUrl',
              city: '$applicantDetails.city',
              district: '$applicantDetails.district',
              experienceLevel: '$applicantDetails.experienceLevel',
              englishLevel: '$applicantDetails.englishLevel',
              availabilityStatus: '$applicantDetails.availabilityStatus',
              isTurkishCitizen: '$applicantDetails.isTurkishCitizen',
              hasWorkPermit: '$applicantDetails.hasWorkPermit',
              hasResidencePermit: '$applicantDetails.hasResidencePermit',
              cvFile: '$applicantDetails.cvFile',
              coverLetter: '$applicantDetails.coverLetter',
              portfolio: '$applicantDetails.portfolio',
              workingExperiences: '$applicantDetails.workingExperiences',
              preferredSectors: '$applicantDetails.preferredSectors',
              workingTimePreferences:
                '$applicantDetails.workingTimePreferences',
              shiftPreferences: '$applicantDetails.shiftPreferences',
              preferredLocations: '$applicantDetails.preferredLocations',
              professions: '$professionDetails',
            },
          },
        },
      );

      const applicants = await this.jobsModel.aggregate(pipeline);

      const totalCountPipeline: any[] = [
        { $match: { _id: jobObjectId } },
        { $unwind: '$applicants' },
      ];

      if (status) {
        totalCountPipeline.push({
          $match: { 'applicants.status': status },
        });
      }

      if (search) {
        totalCountPipeline.push(
          {
            $lookup: {
              from: 'users',
              localField: 'applicants.userId',
              foreignField: '_id',
              as: 'applicantDetails',
            },
          },
          {
            $unwind: {
              path: '$applicantDetails',
              preserveNullAndEmptyArrays: false,
            },
          },
          {
            $match: {
              $or: [
                {
                  'applicantDetails.firstName': {
                    $regex: search,
                    $options: 'i',
                  },
                },
                {
                  'applicantDetails.lastName': {
                    $regex: search,
                    $options: 'i',
                  },
                },
                {
                  'applicantDetails.phone': {
                    $regex: search,
                    $options: 'i',
                  },
                },
                {
                  $expr: {
                    $regexMatch: {
                      input: {
                        $concat: [
                          '$applicantDetails.firstName',
                          ' ',
                          '$applicantDetails.lastName',
                        ],
                      },
                      regex: search,
                      options: 'i',
                    },
                  },
                },
              ],
            },
          },
        );
      }

      totalCountPipeline.push({ $count: 'total' });

      const totalCountResult =
        await this.jobsModel.aggregate(totalCountPipeline);
      const totalCount =
        totalCountResult.length > 0 ? totalCountResult[0].total : 0;

      const totalPages = Math.ceil(totalCount / validatedLimit);

      this.logger.debug(
        `Found ${applicants.length} applicants for job: ${jobId}, total count: ${totalCount}${search ? `, search: ${search}` : ''}`,
      );

      return {
        data: applicants,
        totalPages,
        currentPage: validatedPage,
        totalCount,
        jobTitle: job.title,
      };
    } catch (error) {
      this.logger.logError(error, undefined, 'JobsService', {
        jobId,
        employerId,
      });
      throw error;
    }
  }

  async updateApplicantStatus(
    jobId: string,
    applicantUserId: string,
    employerId: string,
    status: ApplicantStatus,
  ) {
    const startTime = Date.now();
    this.logger.debug(
      `Updating applicant status for job: ${jobId}, applicant: ${applicantUserId}, status: ${status}`,
    );

    try {
      // İlk olarak job'ın bu employer'a ait olup olmadığını kontrol et
      const job = await this.jobsModel
        .findOne({
          _id: jobId,
          userId: employerId,
        })
        .exec();

      if (!job) {
        this.logger.warn(`Job not found or not owned by employer: ${jobId}`);
        throw new Error(
          'Job not found or you are not authorized to update applicant status',
        );
      }

      // Başvuran kişiyi bul ve durumunu güncelle
      const applicantIndex = job.applicants.findIndex(
        (applicant) => applicant.userId.toString() === applicantUserId,
      );

      if (applicantIndex === -1) {
        this.logger.warn(`Applicant not found for job: ${jobId}`);
        throw new Error('Applicant not found for this job');
      }

      job.applicants[applicantIndex].status = status;
      await job.save();

      this.logger.logDatabaseOperation(
        'update',
        'jobs',
        Date.now() - startTime,
        'JobsService',
        { jobId, applicantUserId, status },
      );

      return {
        message: 'Applicant status updated successfully',
        applicant: job.applicants[applicantIndex],
      };
    } catch (error) {
      this.logger.logError(error, undefined, 'JobsService', {
        jobId,
        applicantUserId,
        status,
      });
      throw error;
    }
  }

  async getMyJobsList(employerId: string) {
    return await this.jobsModel
      .find({ userId: employerId })
      .select('_id title')
      .sort({ createdAt: -1 })
      .exec();
  }

  async getRecentApplications(employerId: string) {
    this.logger.debug(
      `Getting recent applications for employer: ${employerId}`,
    );

    try {
      const employerObjectId = new Types.ObjectId(employerId);

      const pipeline: any[] = [
        {
          $match: {
            userId: employerObjectId,
            'applicants.0': { $exists: true },
          },
        },
        {
          $unwind: '$applicants',
        },
        {
          $match: {
            'applicants.status': ApplicantStatus.APPLIED,
          },
        },
        {
          $lookup: {
            from: 'users',
            localField: 'applicants.userId',
            foreignField: '_id',
            as: 'applicantDetails',
          },
        },
        {
          $unwind: {
            path: '$applicantDetails',
            preserveNullAndEmptyArrays: false,
          },
        },
        {
          $lookup: {
            from: 'professions',
            localField: 'applicantDetails.professions',
            foreignField: '_id',
            as: 'professionDetails',
          },
        },
        {
          $sort: { 'applicants.appliedAt': -1 },
        },
        {
          $limit: 5,
        },
        {
          $project: {
            _id: 0,
            applicationId: '$applicants._id',
            appliedAt: '$applicants.appliedAt',
            status: '$applicants.status',
            job: {
              id: '$_id',
              title: '$title',
              city: '$city',
              district: '$district',
            },
            applicant: {
              id: '$applicantDetails._id',
              firstName: '$applicantDetails.firstName',
              lastName: '$applicantDetails.lastName',
              email: '$applicantDetails.email',
              phone: '$applicantDetails.phone',
              profileUrl: '$applicantDetails.profileUrl',
              city: '$applicantDetails.city',
              district: '$applicantDetails.district',
              experienceLevel: '$applicantDetails.experienceLevel',
              professions: '$professionDetails',
            },
          },
        },
      ];

      return await this.jobsModel.aggregate(pipeline);
    } catch (error) {
      this.logger.logError(error, undefined, 'JobsService', {
        employerId,
      });
      throw error;
    }
  }
}
