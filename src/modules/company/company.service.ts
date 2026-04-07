import { Injectable } from '@nestjs/common';
import { Company, CompanyReview } from '../../models/company.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  CreateCompanyDto,
  CreateCompanyReviewDto,
  UpdateCompanyReviewDto,
} from 'src/dtos';
import { ResourceService } from 'src/services/resource.service';
import { CustomLoggerService } from 'src/common/services/logger.service';
import { CustomException } from 'src/common/exceptions/custom.exception';
import { User } from 'src/models/user.schema';

@Injectable()
export class CompanyService extends ResourceService<
  Company,
  CreateCompanyDto,
  Partial<CreateCompanyDto>
> {
  private readonly logger = new CustomLoggerService('CompanyService');

  constructor(
    @InjectModel(Company.name) private companyModel: Model<Company>,
    @InjectModel(CompanyReview.name) private reviewModel: Model<CompanyReview>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {
    super(companyModel);
  }

  async createReview(createReview: CreateCompanyReviewDto) {
    const company = await this.companyModel.findById(createReview.companyId);
    if (!company) {
      throw new CustomException('Şirket bulunamadı', 404);
    }

    const review = new this.reviewModel({
      ...createReview,
      isApproved: true,
    });

    await review.save();

    // Update company ratings after creating review
    await this.updateCompanyRatings(createReview.companyId);

    this.logger.log(
      `Review created for company ${createReview.companyId} by user ${createReview.fullName}`,
    );
    return review;
  }

  async updateReview(reviewId: string, updateReview: UpdateCompanyReviewDto) {
    const existingReview = await this.reviewModel.findById(reviewId);
    if (!existingReview) {
      throw new CustomException('Değerlendirme bulunamadı', 404);
    }

    const updatedReview = await this.reviewModel.findByIdAndUpdate(
      reviewId,
      { $set: updateReview },
      { new: true, runValidators: true },
    );

    // Update company ratings after updating review
    await this.updateCompanyRatings(existingReview.companyId);

    this.logger.log(`Review updated: ${reviewId}`);
    return updatedReview;
  }

  async deleteReview(reviewId: string) {
    const review = await this.reviewModel.findById(reviewId);
    if (!review) {
      throw new CustomException('Değerlendirme bulunamadı', 404);
    }

    const companyId = review.companyId;

    await this.reviewModel.findByIdAndDelete(reviewId);

    // Update company ratings after deleting review
    await this.updateCompanyRatings(companyId);

    this.logger.log(`Review deleted: ${reviewId}`);

    return { message: 'Değerlendirme başarıyla silindi.' };
  }

  async getCompanyReviews(companyId: string) {
    return await this.reviewModel
      .find({ companyId, isApproved: true })
      .sort({ createdAt: -1 })
      .exec();
  }

  async deleteCompany(companyId: string) {
    const company = await this.companyModel.findById(companyId);
    if (!company) {
      throw new CustomException('Şirket bulunamadı', 404);
    }

    const isConnectedByUser = await this.userModel.findOne({ companyId });

    if (isConnectedByUser) {
      throw new CustomException(
        'Bu şirket bir kullanıcıya bağlı, silinemez. Lütfen kullanıcıyı önce kullanıcıyı silin.',
        400,
      );
    }

    await company.deleteOne();
    this.logger.log(`Company deleted: ${companyId}`);
    return { message: 'Şirket başarıyla silindi.' };
  }

  private async updateCompanyRatings(companyId: Types.ObjectId | string) {
    const reviews = await this.reviewModel.find({
      companyId: companyId,
      isApproved: true,
    });

    if (reviews.length === 0) {
      await this.companyModel.findByIdAndUpdate(companyId, {
        averageRatings: {
          workEnvironment: 0,
          management: 0,
          salary: 0,
          benefits: 0,
          workLifeBalance: 0,
          overall: 0,
        },
        ratingStats: {
          oneStar: 0,
          twoStar: 0,
          threeStar: 0,
          fourStar: 0,
          fiveStar: 0,
          totalReviews: 0,
        },
      });
      return;
    }

    // Filter out reviews that don't have valid ratings
    const validReviews = reviews.filter(
      (review) =>
        review.workEnvironment !== null &&
        review.workEnvironment !== undefined &&
        review.management !== null &&
        review.management !== undefined &&
        review.salary !== null &&
        review.salary !== undefined &&
        review.benefits !== null &&
        review.benefits !== undefined &&
        review.workLifeBalance !== null &&
        review.workLifeBalance !== undefined &&
        review.overall !== null &&
        review.overall !== undefined,
    );

    if (validReviews.length === 0) {
      await this.companyModel.findByIdAndUpdate(companyId, {
        averageRatings: {
          workEnvironment: 0,
          management: 0,
          salary: 0,
          benefits: 0,
          workLifeBalance: 0,
          overall: 0,
        },
        ratingStats: {
          oneStar: 0,
          twoStar: 0,
          threeStar: 0,
          fourStar: 0,
          fiveStar: 0,
          totalReviews: 0,
        },
      });
      return;
    }

    const averages = {
      workEnvironment: 0,
      management: 0,
      salary: 0,
      benefits: 0,
      workLifeBalance: 0,
      overall: 0,
    };

    const stats = {
      oneStar: 0,
      twoStar: 0,
      threeStar: 0,
      fourStar: 0,
      fiveStar: 0,
      totalReviews: validReviews.length,
    };

    validReviews.forEach((review) => {
      averages.workEnvironment += review.workEnvironment || 0;
      averages.management += review.management || 0;
      averages.salary += review.salary || 0;
      averages.benefits += review.benefits || 0;
      averages.workLifeBalance += review.workLifeBalance || 0;
      averages.overall += review.overall || 0;

      const overallRating = review.overall || 0;
      switch (Math.round(overallRating)) {
        case 1:
          stats.oneStar++;
          break;
        case 2:
          stats.twoStar++;
          break;
        case 3:
          stats.threeStar++;
          break;
        case 4:
          stats.fourStar++;
          break;
        case 5:
          stats.fiveStar++;
          break;
      }
    });

    Object.keys(averages).forEach((key) => {
      averages[key] = parseFloat(
        (averages[key] / validReviews.length).toFixed(2),
      );
    });

    await this.companyModel.findByIdAndUpdate(companyId, {
      averageRatings: averages,
      ratingStats: stats,
      recentReviews: validReviews.slice(-5).map((r) => r._id),
    });
  }
}
