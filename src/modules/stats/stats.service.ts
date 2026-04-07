import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User } from '../../models/user.schema';
import { CustomLoggerService } from 'src/common/services/logger.service';
import { Jobs } from 'src/models/jobs.schema';
import { certificateEnrollment } from 'src/models/certificateEnrollment.schema';
import { Types } from 'mongoose';
import { ApplicantStatus } from 'src/common/enums/applicant.enum';
import { Payment } from 'src/models/payment.schema';
import { Subscription } from 'src/models/subscription.schema';
import { SubscriptionStatus } from 'src/common/enums/subscription.enum';
import { Company } from 'src/models/company.schema';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class StatsService {
  private readonly logger = new CustomLoggerService('StatsService');

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Jobs.name) private jobsModel: Model<Jobs>,
    @InjectModel(certificateEnrollment.name)
    private certificateEnrollmentModel: Model<certificateEnrollment>,
    @InjectModel(Payment.name) private paymentModel: Model<Payment>,
    @InjectModel(Subscription.name)
    private subscriptionModel: Model<Subscription>,
    @InjectModel(Company.name) private companyModel: Model<Company>,
  ) {}

  async getJobSeekerDashboardStats(userId: string) {
    const [totalJobs, user, totalApplications, totalCertificates] =
      await Promise.all([
        this.jobsModel.countDocuments(),
        this.userModel.findById(userId).select('englishLevel -_id'),
        this.jobsModel.countDocuments({
          applicants: { $elemMatch: { userId } },
        }),
        this.certificateEnrollmentModel.countDocuments({ userId }),
      ]);

    return {
      totalJobs,
      englishLevel: user?.englishLevel || '-',
      totalApplications,
      totalCertificates,
    };
  }

  async getEmployerDashboardStats(id: string) {
    const userId = new Types.ObjectId(id);

    const [basicStats, applicationsByDay, jobsByCategory] = await Promise.all([
      this.getBasicEmployerStats(userId),

      this.jobsModel.aggregate([
        { $match: { userId } },
        { $unwind: { path: '$applicants', preserveNullAndEmptyArrays: false } },
        {
          $addFields: {
            applicationDate: {
              $dateToString: {
                format: '%d-%m-%Y',
                date: '$applicants.appliedAt',
              },
            },
          },
        },
        {
          $match: {
            'applicants.appliedAt': {
              $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            },
          },
        },
        {
          $group: {
            _id: '$applicationDate',
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            day: '$_id',
            count: 1,
            _id: 0,
          },
        },
        { $sort: { day: 1 } },
      ]),

      this.jobsModel.aggregate([
        { $match: { userId } },
        { $unwind: '$professionCategory' },
        {
          $group: {
            _id: '$professionCategory',
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            name: '$_id',
            count: 1,
            _id: 0,
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    return {
      totalJobs: basicStats.totalJobs || 0,
      totalActiveJobs: basicStats.totalActiveJobs || 0,
      totalApplications: basicStats.totalApplications || 0,
      applicationsByDay,
      jobsByCategory,
    };
  }

  async getEmployerProfileStats(employerId) {
    const userId = new Types.ObjectId(employerId);

    const [basicStats, totalHires] = await Promise.all([
      this.getBasicEmployerStats(userId),
      this.jobsModel.countDocuments({
        userId,
        applicants: { $elemMatch: { status: ApplicantStatus.HIRED } },
      }),
    ]);

    return {
      ...basicStats,
      totalHires,
    };
  }

  async getPaymentAnalytics(): Promise<any> {
    const [
      totalPayments,
      totalRevenue,
      paymentsByStatus,
      paymentsByMonth,
      recentPayments,
      topCertificates,
    ] = await Promise.all([
      // Toplam ödeme sayısı
      this.paymentModel.countDocuments(),

      // Toplam gelir ve ortalama ödeme
      this.paymentModel.aggregate([
        {
          $match: { status: 'SUCCESS' },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$originalAmount' },
            averagePayment: { $avg: '$originalAmount' },
          },
        },
      ]),

      // Durum bazında ödemeler
      this.paymentModel.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$originalAmount' },
          },
        },
        {
          $project: {
            status: '$_id',
            count: 1,
            totalAmount: 1,
            _id: 0,
          },
        },
      ]),

      // Aylık ödeme trendleri (son 12 ay)
      this.paymentModel.aggregate([
        {
          $match: {
            status: 'SUCCESS',
            createdAt: {
              $gte: new Date(new Date().setMonth(new Date().getMonth() - 12)),
            },
          },
        },
        {
          $addFields: {
            monthYear: {
              $dateToString: {
                format: '%m-%Y',
                date: '$createdAt',
              },
            },
          },
        },
        {
          $group: {
            _id: '$monthYear',
            count: { $sum: 1 },
            totalAmount: { $sum: '$originalAmount' },
          },
        },
        {
          $project: {
            month: '$_id',
            count: 1,
            totalAmount: 1,
            _id: 0,
          },
        },
        { $sort: { month: 1 } },
      ]),

      // Son ödemeler (son 10 ödeme)
      this.paymentModel
        .find()
        .populate('userId', 'firstName lastName email')
        .populate('certificateId', 'name')
        .sort({ createdAt: -1 })
        .limit(10)
        .select('originalAmount status createdAt userId certificateId')
        .lean(),

      // En çok satılan sertifikalar
      this.paymentModel.aggregate([
        { $match: { status: 'SUCCESS' } },
        {
          $group: {
            _id: '$certificateId',
            count: { $sum: 1 },
            totalRevenue: { $sum: '$originalAmount' },
          },
        },
        {
          $lookup: {
            from: 'certificates',
            localField: '_id',
            foreignField: '_id',
            as: 'certificate',
          },
        },
        { $unwind: '$certificate' },
        {
          $project: {
            certificateName: '$certificate.name',
            count: 1,
            totalRevenue: 1,
            _id: 0,
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    return {
      totalPayments,
      totalRevenue: totalRevenue[0]?.totalRevenue || 0,
      averagePayment: totalRevenue[0]?.averagePayment || 0,
      paymentsByStatus,
      paymentsByMonth,
      recentPayments,
      topCertificates,
    };
  }

  async getSubscriptionAnalytics(): Promise<any> {
    const currentDate = new Date();
    const lastMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - 1,
      1,
    );

    const [
      subscriptionsByPlan,
      subscriptionsByStatus,
      monthlyTrends,
      recentSubscriptions,
      metricsData,
    ] = await Promise.all([
      // Plan bazında subscription dağılımı
      this.subscriptionModel.aggregate([
        {
          $group: {
            _id: '$plan',
            count: { $sum: 1 },
            totalRevenue: { $sum: '$amount' },
          },
        },
        {
          $project: {
            plan: '$_id',
            count: 1,
            totalRevenue: 1,
            _id: 0,
          },
        },
      ]),

      // Status bazında subscription dağılımı
      this.subscriptionModel.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            status: '$_id',
            count: 1,
            _id: 0,
          },
        },
      ]),

      // Aylık trendler (son 12 ay)
      this.subscriptionModel.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(new Date().setMonth(new Date().getMonth() - 12)),
            },
          },
        },
        {
          $addFields: {
            monthYear: {
              $dateToString: {
                format: '%m-%Y',
                date: '$createdAt',
              },
            },
          },
        },
        {
          $group: {
            _id: '$monthYear',
            newSubscriptions: { $sum: 1 },
            revenue: { $sum: '$amount' },
            activeSubscriptions: {
              $sum: {
                $cond: [{ $eq: ['$status', SubscriptionStatus.ACTIVE] }, 1, 0],
              },
            },
            churnedSubscriptions: {
              $sum: {
                $cond: [
                  { $eq: ['$status', SubscriptionStatus.CANCELLED] },
                  1,
                  0,
                ],
              },
            },
          },
        },
        {
          $project: {
            month: '$_id',
            newSubscriptions: 1,
            activeSubscriptions: 1,
            churnedSubscriptions: 1,
            revenue: 1,
            _id: 0,
          },
        },
        { $sort: { month: 1 } },
      ]),

      // Son subscriptionlar
      this.subscriptionModel
        .find()
        .populate('userId', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .limit(10)
        .select('plan status amount startDate endDate createdAt userId')
        .lean(),

      // Metrikler için genel hesaplamalar
      this.subscriptionModel.aggregate([
        {
          $facet: {
            totalSubscriptions: [{ $count: 'count' }],
            activeSubscriptions: [
              { $match: { status: SubscriptionStatus.ACTIVE } },
              { $count: 'count' },
            ],
            trialSubscriptions: [
              { $match: { isTrialActive: true } },
              { $count: 'count' },
            ],
            totalRevenue: [
              {
                $group: {
                  _id: null,
                  total: { $sum: '$amount' },
                },
              },
            ],
            monthlyChurn: [
              {
                $match: {
                  cancelledAt: { $gte: lastMonth },
                },
              },
              { $count: 'count' },
            ],
            activeLastMonth: [
              {
                $match: {
                  status: SubscriptionStatus.ACTIVE,
                  createdAt: { $lt: lastMonth },
                },
              },
              { $count: 'count' },
            ],
          },
        },
      ]),
    ]);

    const metrics = metricsData[0];
    const totalSubs = metrics.totalSubscriptions[0]?.count || 0;
    const activeSubs = metrics.activeSubscriptions[0]?.count || 0;
    const trialSubs = metrics.trialSubscriptions[0]?.count || 0;
    const totalRevenue = metrics.totalRevenue[0]?.total || 0;
    const churnedLastMonth = metrics.monthlyChurn[0]?.count || 0;
    const activeLastMonth = metrics.activeLastMonth[0]?.count || 0;

    const churnRate =
      activeLastMonth > 0 ? (churnedLastMonth / activeLastMonth) * 100 : 0;
    const averageRevenuePerUser =
      activeSubs > 0 ? totalRevenue / activeSubs : 0;
    const monthlyRecurringRevenue = totalRevenue / 12;

    return {
      metrics: {
        totalSubscriptions: totalSubs,
        activeSubscriptions: activeSubs,
        trialSubscriptions: trialSubs,
        churnRate: Number(churnRate.toFixed(2)),
        averageRevenuePerUser: Number(averageRevenuePerUser.toFixed(2)),
        monthlyRecurringRevenue: Number(monthlyRecurringRevenue.toFixed(2)),
      },
      subscriptionsByPlan,
      subscriptionsByStatus,
      monthlyTrends,
      recentSubscriptions,
    };
  }

  async getSystemAnalytics() {
    const [
      usersByRole,
      jobsByStatus,
      monthlyGrowth,
      topCategories,
      platformMetricsData,
    ] = await Promise.all([
      this.userModel.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 },
            activeCount: {
              $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] },
            },
          },
        },
        {
          $project: {
            role: '$_id',
            count: 1,
            activeCount: 1,
            _id: 0,
          },
        },
      ]),

      this.jobsModel.aggregate([
        {
          $group: {
            _id: {
              $cond: [{ $eq: ['$isActive', true] }, 'active', 'inactive'],
            },
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            status: '$_id',
            count: 1,
            _id: 0,
          },
        },
      ]),

      this.userModel.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(new Date().setMonth(new Date().getMonth() - 12)),
            },
          },
        },
        {
          $addFields: {
            monthYear: {
              $dateToString: {
                format: '%m-%Y',
                date: '$createdAt',
              },
            },
          },
        },
        {
          $group: {
            _id: '$monthYear',
            newUsers: { $sum: 1 },
            newJobSeekers: {
              $sum: {
                $cond: [{ $eq: ['$role', Role.JobSeeker] }, 1, 0],
              },
            },
            newEmployers: {
              $sum: {
                $cond: [{ $eq: ['$role', Role.Employer] }, 1, 0],
              },
            },
          },
        },
        {
          $lookup: {
            from: 'jobs',
            let: { month: '$_id' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          {
                            $dateToString: {
                              format: '%m-%Y',
                              date: '$createdAt',
                            },
                          },
                          '$$month',
                        ],
                      },
                    ],
                  },
                },
              },
              { $count: 'count' },
            ],
            as: 'jobsData',
          },
        },
        {
          $lookup: {
            from: 'jobs',
            let: { month: '$_id' },
            pipeline: [
              { $unwind: '$applicants' },
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          {
                            $dateToString: {
                              format: '%m-%Y',
                              date: '$applicants.appliedAt',
                            },
                          },
                          '$$month',
                        ],
                      },
                    ],
                  },
                },
              },
              { $count: 'count' },
            ],
            as: 'applicationsData',
          },
        },
        {
          $project: {
            month: '$_id',
            newUsers: 1,
            newJobSeekers: 1,
            newEmployers: 1,
            newJobs: { $ifNull: [{ $arrayElemAt: ['$jobsData.count', 0] }, 0] },
            newApplications: {
              $ifNull: [{ $arrayElemAt: ['$applicationsData.count', 0] }, 0],
            },
            _id: 0,
          },
        },
        { $sort: { month: 1 } },
      ]),

      this.jobsModel.aggregate([
        { $unwind: '$professionCategory' },
        {
          $group: {
            _id: '$professionCategory',
            jobCount: { $sum: 1 },
            applicationCount: {
              $sum: { $size: { $ifNull: ['$applicants', []] } },
            },
          },
        },
        {
          $project: {
            category: '$_id',
            jobCount: 1,
            applicationCount: 1,
            _id: 0,
          },
        },
        { $sort: { jobCount: -1 } },
        { $limit: 10 },
      ]),

      // Platform metrikleri
      Promise.all([
        this.userModel.countDocuments(),
        this.userModel.countDocuments({ role: Role.Employer }),
        this.userModel.countDocuments({ role: Role.JobSeeker }),
        this.userModel.countDocuments({ isActive: true }),
        this.jobsModel.countDocuments(),
        this.jobsModel.countDocuments({ isActive: true }),
        this.jobsModel.aggregate([
          {
            $group: {
              _id: null,
              totalApplications: {
                $sum: { $size: { $ifNull: ['$applicants', []] } },
              },
            },
          },
        ]),
        this.companyModel.countDocuments(),
        this.jobsModel.aggregate([
          {
            $match: { 'applicants.0': { $exists: true } },
          },
          {
            $group: {
              _id: null,
              avgApplications: {
                $avg: { $size: { $ifNull: ['$applicants', []] } },
              },
            },
          },
        ]),
      ]),
    ]);

    const [
      totalUsers,
      totalEmployers,
      totalJobSeekers,
      activeUsers,
      totalJobs,
      activeJobs,
      totalApplicationsData,
      totalCompanies,
      avgApplicationsData,
    ] = platformMetricsData;

    const totalApplications = totalApplicationsData[0]?.totalApplications || 0;
    const averageApplicationsPerJob =
      avgApplicationsData[0]?.avgApplications || 0;

    return {
      platformMetrics: {
        totalUsers,
        totalEmployers,
        totalJobSeekers,
        activeUsers,
        totalJobs,
        activeJobs,
        totalApplications,
        totalCompanies,
        averageApplicationsPerJob: Number(averageApplicationsPerJob.toFixed(2)),
      },
      usersByRole,
      jobsByStatus,
      monthlyGrowth,
      topCategories,
    };
  }

  private async getBasicEmployerStats(id) {
    const userId = new Types.ObjectId(id);

    const [basicStats] = await Promise.all([
      this.jobsModel
        .aggregate([
          { $match: { userId } },
          {
            $group: {
              _id: null,
              totalJobs: { $sum: 1 },
              totalActiveJobs: {
                $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] },
              },
              totalApplications: {
                $sum: { $size: { $ifNull: ['$applicants', []] } },
              },
            },
          },
        ])
        .then((res) => res[0] || {}),
    ]);

    return {
      totalJobs: basicStats.totalJobs || 0,
      totalActiveJobs: basicStats.totalActiveJobs || 0,
      totalApplications: basicStats.totalApplications || 0,
    };
  }
}
