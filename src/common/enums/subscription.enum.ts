export enum SubscriptionPlan {
  FREE_TRIAL = 'free_trial',
  BASIC = 'basic',
  PROFESSIONAL = 'professional',
  SILVER = 'silver',
  GOLD = 'gold',
  TEST = 'test',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
  PENDING = 'pending',
  FAILED = 'failed',
  TRIAL = 'trial',
}

export const SUBSCRIPTION_LIMITS = {
  [SubscriptionPlan.TEST]: {
    jobSeekerViewLimit: 5,
    jobPostLimit: 1,
    resetPeriodMonths: 1,
    employeePoolAccess: 5,
    price: 1,
  },
  [SubscriptionPlan.FREE_TRIAL]: {
    jobSeekerViewLimit: 3,
    jobPostLimit: 0,
    resetPeriodMonths: 0.25,
    employeePoolAccess: 10,
    price: 0,
  },
  [SubscriptionPlan.BASIC]: {
    jobSeekerViewLimit: 10,
    jobPostLimit: 1,
    resetPeriodMonths: 6,
    price: 35998.8,
    employeePoolAccess: 10,
  },
  [SubscriptionPlan.PROFESSIONAL]: {
    jobSeekerViewLimit: -1,
    jobPostLimit: -1,
    resetPeriodMonths: 12,
    price: 47998.8,
    employeePoolAccess: -1,
  },
  [SubscriptionPlan.SILVER]: {
    jobSeekerViewLimit: -1,
    jobPostLimit: -1,
    resetPeriodMonths: 12,
    price: 60000,
    employeePoolAccess: -1,
  },
  [SubscriptionPlan.GOLD]: {
    jobSeekerViewLimit: -1,
    jobPostLimit: -1,
    resetPeriodMonths: 12,
    price: 120000,
    employeePoolAccess: -1,
  },
};

// Ek olarak referans kodlarına göre plan bulma helper'ı
export const findPlanByReferenceCode = (
  referenceCode: string,
): SubscriptionPlan | null => {
  for (const [plan, config] of Object.entries(SUBSCRIPTION_LIMITS)) {
    if ('referenceCode' in config && config.referenceCode === referenceCode) {
      return plan as SubscriptionPlan;
    }
  }
  return null;
};
