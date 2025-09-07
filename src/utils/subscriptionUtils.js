export function isSubscriptionExpired(subscription) {
  console.log("subscription", subscription)
  if (!subscription || !subscription.planId) return true;

  const now = new Date();
  const plan = subscription.planId;

  // FREE PLAN
  if (plan.isFree) {
    console.log("running block 1")
    const dayLimit = plan.dayLimit || 0;
    const trialEnd = new Date(new Date(subscription.startDate).getTime() + dayLimit * 86400000);
    return now > trialEnd;
  }

  // PAID PLAN
  if (subscription.cancelAtPeriodEnd && subscription.endDate) {
        console.log("running block 2")
    return now > new Date(subscription.endDate);
  }

  if (subscription.nextRenewalDate) {
        console.log("running block 3")
    return now > new Date(subscription.nextRenewalDate);
  }

  return false;
}

export function isFeatureBlocked({ subscription, featureKey }) {
  if (!subscription) return true;

  const isExpired = isSubscriptionExpired(subscription);
  const feature = subscription.featureUsages?.find((f) => f.featureKey === featureKey);
  const used = feature?.used || 0;
  const limit = feature?.limit;

  if (isExpired) return true;
  if (limit === null) return false; // unlimited
  return used >= limit;
}
