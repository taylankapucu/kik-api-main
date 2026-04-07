import { Injectable } from '@nestjs/common';
import { CustomException } from 'src/common/exceptions/custom.exception';
import { User } from '../../models/user.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { hashData } from 'src/helpers/hasing-helper';
import { CreateUserDto } from 'src/dtos';
import { ResourceService } from 'src/services/resource.service';
import { CustomLoggerService } from 'src/common/services/logger.service';
import { Role } from 'src/common/enums/role.enum';
import {
  SUBSCRIPTION_LIMITS,
  SubscriptionPlan,
} from 'src/common/enums/subscription.enum';
import { LanguageTest } from 'src/models/language-test.schema';
import { Jobs } from 'src/models/jobs.schema';
import { IyzicoService } from '../iyzico/iyzico.service';

@Injectable()
export class UserService extends ResourceService<
  User,
  CreateUserDto,
  Partial<User>
> {
  private readonly logger = new CustomLoggerService('UserService');

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(LanguageTest.name)
    private languageTestModel: Model<LanguageTest>,
    @InjectModel(Jobs.name) private jobsModel: Model<Jobs>,
    private iyzicoService: IyzicoService,
  ) {
    super(userModel);
  }

  async findByEmail(email: string): Promise<User> {
    const startTime = Date.now();
    this.logger.debug(`Finding user by email: ${email}`);

    try {
      const user = await this.findOne({ email });

      this.logger.logDatabaseOperation(
        'findOne',
        'users',
        Date.now() - startTime,
        'UserService',
        { email },
      );

      return user;
    } catch (error) {
      this.logger.logError(error, undefined, 'UserService', { email });
      throw error;
    }
  }

  async updateUser(
    id: string,
    updateData: Partial<CreateUserDto>,
  ): Promise<User> {
    const startTime = Date.now();
    this.logger.log(`Updating user: ${id}`);

    updateData.rating = undefined;

    try {
      if (updateData.password) {
        updateData.password = await hashData(updateData.password);
      }

      if (updateData.englishLevel) {
        const languageTest = await this.languageTestModel.findOne({
          userId: id,
        });

        if (!languageTest || languageTest.attempts.length === 0) {
          throw new CustomException(
            'İngilizce seviyesi güncellemek için önce dil testini tamamlamanız gerekiyor.',
            400,
          );
        }

        const hasValidLevel = languageTest.attempts.some(
          (attempt) =>
            (attempt.status === 'completed' ||
              attempt.status === 'abandoned') &&
            attempt.resultLevel === updateData.englishLevel,
        );

        if (!hasValidLevel) {
          throw new CustomException(
            'Belirtilen İngilizce seviyesi test sonuçlarınızda bulunamadı.',
            400,
          );
        }
      }

      if (updateData.availabilityStatus) {
        updateData.lastControlDate = new Date();
        updateData.lastReminderSent = undefined;
        updateData.deactivatedAt = undefined;
      }

      const updatedUser = await this.userModel
        .findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
        .select('-password')
        .exec();

      if (!updatedUser) {
        this.logger.warn(`User update failed - user not found: ${id}`);
        throw new CustomException('Kullanıcı bulunamadı.', 404);
      }

      this.logger.logDatabaseOperation(
        'update',
        'users',
        Date.now() - startTime,
        'UserService',
      );

      this.logger.logBusiness('user_updated', id, 'User', 'UserService', {
        updatedFields: Object.keys(updateData),
      });

      this.logger.log(
        `User updated successfully: ${updatedUser.email} (ID: ${id})`,
      );
      return updatedUser;
    } catch (error) {
      this.logger.logError(error, undefined, 'UserService', { userId: id });
      throw error;
    }
  }

  async delete(id: string): Promise<{ message: string }> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new CustomException('Kullanıcı bulunamadı.', 404);
    }

    if (user.role === Role.SuperAdmin) {
      throw new CustomException('Super Admin kullanıcıları silinemez.', 403);
    }

    await this.userModel.deleteOne({ _id: id }).exec();
    return { message: 'Kullanıcı başarıyla silindi.' };
  }

  async findUserById(id: string) {
    const user = await this.userModel
      .findById(id)
      .populate('professions.id', 'name category')
      .select('-password')
      .exec();

    if (user.role === Role.JobSeeker) {
      const languageTests = await this.languageTestModel
        .findOne({ userId: id })
        .exec();
      const applications = await this.jobsModel
        .find({ 'applicants.userId': id })
        .select('title userId applicants')
        .populate({
          path: 'userId',
          select: 'companyId',
          populate: {
            path: 'companyId',
            select: 'name',
          },
        })
        .exec();

      return {
        languageTests,
        user,
        applications,
      };
    }

    if (user.role === Role.Employer) {
      const jobPostings = await this.jobsModel
        .find({ userId: id })
        .populate({
          path: 'professions.id',
          select: 'name category experienceLevel',
        })
        .populate({
          path: 'userId',
          select: 'companyId',
          populate: {
            path: 'companyId',
            select: 'name',
          },
        })
        .populate({
          path: 'applicants.userId',
          model: 'User',
          select: 'firstName lastName email',
        })
        .exec();

      return {
        user,
        jobPostings,
      };
    }

    return {
      user,
    };
  }

  async getJobSeekerList(filter, requestingUserId?: string) {
    const {
      page,
      limit,
      professions,
      sector,
      availabilityStatus,
      englishLevel,
      search,
      hasWorkPermit,
    } = filter;

    // Abonelik kontrolü
    if (requestingUserId) {
      await this.checkAndUpdateSubscriptionLimits(requestingUserId);
    }

    const query: any = {
      isActive: true,
      role: Role.JobSeeker,
      availabilityStatus: {
        $ne: 'not_available',
        ...(availabilityStatus ? { $eq: availabilityStatus } : {}),
      },
    };

    if (professions) {
      const professionIds = professions.split(',');
      query['professions.id'] = { $in: professionIds };
    }

    if (sector) {
      query.preferredSectors = { $in: sector.split(',') };
    }

    if (englishLevel) {
      query.englishLevel = { $in: englishLevel.split(',') };
    }

    if (hasWorkPermit) {
      const workPermitValues = hasWorkPermit
        .split(',')
        .map((val) => val === 'true');
      query.hasWorkPermit = { $in: workPermitValues };
    }

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const result = await this.paginate(
      page,
      limit,
      query,
      [{ path: 'professions.id', select: 'name category' }],
      -1,
      {
        _id: 1,
        firstName: 1,
        lastName: 1,
        profileUrl: 1,
        isActive: 1,
        isTurkishCitizen: 1,
        rating: 1,
        city: 1,
        district: 1,
        experienceLevel: 1,
        availabilityStatus: 1,
        englishLevel: 1,
        hasWorkPermit: 1,
        hasResidencePermit: 1,
        professions: 1,
        createdAt: 1,
      },
    );

    // Kullanıcının görüntüleme sayısını artır
    if (requestingUserId && result.data.length > 0) {
      await this.incrementJobSeekerViews(requestingUserId, result.data.length);
    }

    return result;
  }

  async getJobSeeker(id: string) {
    return await this.findOne(
      {
        _id: id,
        role: Role.JobSeeker,
        isActive: true,
        availabilityStatus: {
          $ne: 'not_available',
        },
      },
      {
        password: 0,
        __v: 0,
        address: 0,
        identityNumber: 0,
        postalCode: 0,
      },
      [{ path: 'professions.id', select: 'name category' }],
    );
  }

  async getAllUsersWithPagination(
    page: number = 1,
    limit: number = 10,
    searchTerm?: string,
    role?: string,
    sortBy: string = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc',
    availabilityStatus?: string,
    isActive?: string,
  ) {
    const startTime = Date.now();
    this.logger.debug(
      `Getting all users with pagination - page: ${page}, limit: ${limit}, search: ${searchTerm}, role: ${role}, availabilityStatus: ${availabilityStatus}, isActive: ${isActive}`,
    );

    try {
      const query: any = {};

      if (searchTerm) {
        query.$or = [
          { firstName: { $regex: searchTerm, $options: 'i' } },
          { lastName: { $regex: searchTerm, $options: 'i' } },
          { email: { $regex: searchTerm, $options: 'i' } },
        ];
      }

      if (role) {
        query.role = role;
      }

      if (availabilityStatus) {
        query.availabilityStatus = availabilityStatus;
      }

      if (isActive !== undefined && isActive !== '') {
        query.isActive = isActive === 'true';
      }

      const sort: any = {};
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

      const result = await this.paginate(
        page,
        limit,
        query,
        [{ path: 'companyId', select: 'companyName email phone -_id' }],
        sortOrder === 'asc' ? 1 : -1,
        { password: 0, __v: 0 },
      );

      this.logger.logDatabaseOperation(
        'paginate',
        'users',
        Date.now() - startTime,
        'UserService',
        { page, limit, searchTerm, role },
      );

      this.logger.debug(
        `Successfully retrieved ${result.data.length} users (page ${page} of ${result.totalPages})`,
      );

      return result;
    } catch (error) {
      this.logger.logError(error, undefined, 'UserService', {
        page,
        limit,
        searchTerm,
        role,
      });
      throw error;
    }
  }

  // Abonelik kontrol metodları
  async checkAndUpdateSubscriptionLimits(userId: string): Promise<void> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new CustomException('Kullanıcı bulunamadı.', 404);
    }

    // Aylık reset kontrolü
    const today = new Date();
    const currentMonth = today.getFullYear() * 12 + today.getMonth();
    const lastResetDate = user.lastResetDate
      ? new Date(user.lastResetDate)
      : new Date();
    const lastResetMonth =
      lastResetDate.getFullYear() * 12 + lastResetDate.getMonth();

    if (currentMonth > lastResetMonth) {
      // Aylık sayaçları sıfırla
      await this.userModel.findByIdAndUpdate(userId, {
        monthlyJobSeekerViews: 0,
        lastResetDate: new Date(),
      });
      user.monthlyJobSeekerViews = 0;
    }

    // Abonelik limitlerini kontrol et
    const currentSubs = await this.iyzicoService.getActiveSubscription(userId);

    const userPlan = currentSubs?.plan || SubscriptionPlan.FREE_TRIAL;
    const limits = SUBSCRIPTION_LIMITS[userPlan];

    if (
      limits.jobSeekerViewLimit !== -1 &&
      (user.monthlyJobSeekerViews || 0) >= limits.jobSeekerViewLimit
    ) {
      throw new CustomException(
        `Aylık iş arayan görüntüleme limitiniz dolmuştur. Limitiniz: ${limits.jobSeekerViewLimit}`,
        429,
      );
    }
  }

  async incrementJobSeekerViews(
    userId: string,
    viewCount: number,
  ): Promise<void> {
    // Abonelik limitini kontrol et
    const currentSubs = await this.iyzicoService.getActiveSubscription(userId);
    const userPlan = currentSubs?.plan || SubscriptionPlan.FREE_TRIAL;
    const limits = SUBSCRIPTION_LIMITS[userPlan];

    // Eğer limit -1 (sınırsız) ise sayacı artırma
    if (limits.jobSeekerViewLimit === -1) {
      this.logger.log(
        `User ${userId} has unlimited views. Skipping counter increment.`,
      );
      return;
    }

    await this.userModel.findByIdAndUpdate(userId, {
      $inc: { monthlyJobSeekerViews: viewCount },
    });

    this.logger.log(
      `User ${userId} viewed ${viewCount} job seekers. Total monthly views updated.`,
    );
  }

  async getUserSubscriptionInfo(userId: string) {
    const user = await this.userModel
      .findById(userId)
      .select('monthlyJobSeekerViews lastResetDate')
      .exec();

    if (!user) {
      throw new CustomException('Kullanıcı bulunamadı.', 404);
    }

    const currentSubs = await this.iyzicoService.getActiveSubscription(userId);

    const limits =
      SUBSCRIPTION_LIMITS[currentSubs?.plan || SubscriptionPlan.FREE_TRIAL];

    // Aylık reset kontrolü
    const today = new Date();
    const currentMonth = today.getFullYear() * 12 + today.getMonth();
    const lastResetDate = user.lastResetDate
      ? new Date(user.lastResetDate)
      : new Date();
    const lastResetMonth =
      lastResetDate.getFullYear() * 12 + lastResetDate.getMonth();

    let monthlyViews = user.monthlyJobSeekerViews || 0;
    if (currentMonth > lastResetMonth) {
      monthlyViews = 0;
    }

    return {
      subscriptionPlan: currentSubs?.plan || SubscriptionPlan.FREE_TRIAL,
      subscriptionStatus: currentSubs?.status,
      subscriptionStartDate: currentSubs?.startDate,
      subscriptionEndDate: currentSubs?.endDate,
      limits: {
        jobSeekerViewLimit: limits.jobSeekerViewLimit,
        jobPostLimit: limits.jobPostLimit,
        resetPeriod: limits.resetPeriodMonths,
      },
      usage: {
        monthlyJobSeekerViews: monthlyViews,
        remainingViews:
          limits.jobSeekerViewLimit === -1
            ? -1
            : Math.max(0, limits.jobSeekerViewLimit - monthlyViews),
      },
    };
  }

  async findUsersByPhones(phoneNumbers: string[]): Promise<User[]> {
    const startTime = Date.now();
    this.logger.debug(
      `Finding users by phone numbers: ${phoneNumbers.join(', ')}`,
    );

    try {
      const users = await this.userModel.find({ phone: { $in: phoneNumbers } });

      this.logger.logDatabaseOperation(
        'find',
        'users',
        Date.now() - startTime,
        'UserService',
        { phoneCount: phoneNumbers.length },
      );

      return users;
    } catch (error) {
      this.logger.error(
        `Error finding users by phones: ${error.message}`,
        error.stack,
      );
      throw new CustomException('Error finding users by phone numbers', 500);
    }
  }
}
