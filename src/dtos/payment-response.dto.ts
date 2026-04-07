import { ApiProperty } from '@nestjs/swagger';

export class PaymentResponseDto {
  @ApiProperty()
  _id: string;

  @ApiProperty()
  amount: number;

  @ApiProperty()
  status: string;

  @ApiProperty()
  iyzicoToken: string;

  @ApiProperty()
  iyzicoConversationId: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: string;
    isActive: boolean;
  };

  @ApiProperty()
  certificate: {
    _id: string;
    name: string;
    description: string;
    price: number;
    category: string;
  };
}

export class SubscriptionResponseDto {
  @ApiProperty()
  _id: string;

  @ApiProperty()
  plan: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  amount: number;

  @ApiProperty()
  currency: string;

  @ApiProperty()
  startDate: Date;

  @ApiProperty()
  endDate: Date;

  @ApiProperty()
  trialEndDate: Date;

  @ApiProperty()
  isTrialActive: boolean;

  @ApiProperty()
  autoRenew: boolean;

  @ApiProperty()
  cancelledAt: Date;

  @ApiProperty()
  lastPaymentDate: Date;

  @ApiProperty()
  nextPaymentDate: Date;

  @ApiProperty()
  iyzicoToken: string;

  @ApiProperty()
  iyzicoConversationId: string;

  @ApiProperty()
  iyzicoSubscriptionReferenceCode: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: string;
    isActive: boolean;
  };
}

export class PaymentStatsDto {
  @ApiProperty()
  payments: {
    totalPayments: number;
    totalRevenue: number;
    avgPayment: number;
  };

  @ApiProperty()
  subscriptions: {
    totalSubscriptions: number;
    totalSubscriptionRevenue: number;
    avgSubscription: number;
    activeSubscriptions: number;
  };

  @ApiProperty()
  monthlyPayments: Array<{
    _id: { year: number; month: number };
    count: number;
    revenue: number;
  }>;
}
