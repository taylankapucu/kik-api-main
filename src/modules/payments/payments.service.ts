import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payment } from '../../models/payment.schema';
import { Subscription } from '../../models/subscription.schema';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<Payment>,
    @InjectModel(Subscription.name)
    private subscriptionModel: Model<Subscription>,
  ) {}

  async getAllPayments(paginationQuery: any) {
    const {
      page = 1,
      limit = 10,
      user,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = paginationQuery;
    const skip = (page - 1) * limit;

    let searchCondition = {};
    if (user) {
      searchCondition = {
        $or: [
          { 'user.firstName': { $regex: user, $options: 'i' } },
          { 'user.lastName': { $regex: user, $options: 'i' } },
          { 'user.email': { $regex: user, $options: 'i' } },
        ],
      };
    }

    if (status) {
      searchCondition['status'] = status;
    }

    const sortObj: any = {};
    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const actualSortField = sortBy || 'createdAt';
    sortObj[actualSortField] = sortDirection;

    const payments = await this.paymentModel.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $lookup: {
          from: 'certificates',
          localField: 'certificateId',
          foreignField: '_id',
          as: 'certificate',
        },
      },
      { $unwind: '$user' },
      { $unwind: '$certificate' },
      ...(user ? [{ $match: searchCondition }] : []),
      { $sort: sortObj },
      { $skip: skip },
      { $limit: Number(limit) },
      {
        $project: {
          _id: 1,
          originalAmount: 1,
          shippingAmount: 1,
          includeShipping: 1,
          status: 1,
          iyzicoToken: 1,
          iyzicoConversationId: 1,
          createdAt: 1,
          updatedAt: 1,
          user: {
            _id: 1,
            firstName: 1,
            lastName: 1,
            email: 1,
            phone: 1,
            role: 1,
            isActive: 1,
          },
          certificate: {
            _id: 1,
            name: 1,
            duration: 1,
            price: 1,
          },
        },
      },
    ]);

    const total = await this.paymentModel.countDocuments({});

    return {
      data: payments,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(total / limit),
        totalCount: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async getAllSubscriptions(paginationQuery: any) {
    const {
      page = 1,
      limit = 10,
      user,
      userId,
      plan,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = paginationQuery;
    const skip = (page - 1) * limit;

    const sortObj: any = {};
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    sortObj[sortBy] = sortDirection;

    const pipeline: any[] = [
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user',
          pipeline: [
            {
              $project: {
                _id: 1,
                firstName: 1,
                lastName: 1,
                email: 1,
                phone: 1,
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: '$user',
          preserveNullAndEmptyArrays: true, // Eğer user bulunamazsa null döner
        },
      },
    ];

    // userId ile doğrudan filtreleme (ObjectId ile)
    if (userId) {
      pipeline.push({
        $match: {
          userId: new Types.ObjectId(userId),
        },
      });
    }

    // user parametresi ile text araması
    if (user) {
      pipeline.push({
        $match: {
          $or: [
            { 'user.firstName': { $regex: user, $options: 'i' } },
            { 'user.lastName': { $regex: user, $options: 'i' } },
            { 'user.email': { $regex: user, $options: 'i' } },
            { 'user.phone': { $regex: user, $options: 'i' } },
          ],
        },
      });
    }

    if (plan) {
      pipeline.push({
        $match: {
          plan: plan,
        },
      });
    }

    if (status) {
      pipeline.push({
        $match: {
          status: status,
        },
      });
    }

    // Toplam sayıyı hesapla
    const countPipeline = [...pipeline, { $count: 'total' }];
    const countResult = await this.subscriptionModel.aggregate(countPipeline);
    const total = countResult[0]?.total || 0;

    // Sıralama, sayfalama ve projection
    pipeline.push(
      { $sort: sortObj },
      { $skip: skip },
      { $limit: Number(limit) },
      {
        $project: {
          _id: 1,
          plan: 1,
          status: 1,
          amount: 1,
          currency: 1,
          isTrialActive: 1,
          autoRenew: 1,
          createdAt: 1,
          updatedAt: 1,
          endDate: 1,
          nextPaymentDate: 1,
          lastPaymentDate: 1,
          cancelledAt: 1,
          user: {
            _id: '$user._id',
            firstName: '$user.firstName',
            lastName: '$user.lastName',
            email: '$user.email',
            phone: '$user.phone',
          },
        },
      },
    );

    const allSubscriptions = await this.subscriptionModel.aggregate(pipeline);

    return {
      data: allSubscriptions,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(total / limit),
        totalCount: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async getPaymentById(id: string) {
    const payment = await this.paymentModel
      .findById(id)
      .populate('userId', 'firstName lastName email phone role isActive')
      .populate('certificateId', 'name description price category')
      .exec();

    if (!payment) {
      throw new Error('Payment not found');
    }

    return payment;
  }

  async getSubscriptionById(id: string) {
    const subscription = await this.subscriptionModel
      .findById(id)
      .populate('userId', 'firstName lastName email phone role isActive')
      .exec();

    if (!subscription) {
      throw new Error('Subscription not found');
    }

    return subscription;
  }

  async getUserPaymentHistory(userId: string) {
    const payments = await this.paymentModel
      .find({ userId })
      .populate('certificateId', 'name description price category')
      .sort({ createdAt: -1 })
      .exec();

    const subscriptions = await this.subscriptionModel
      .find({ userId })
      .sort({ createdAt: -1 })
      .exec();

    return {
      payments,
      subscriptions,
    };
  }
}
