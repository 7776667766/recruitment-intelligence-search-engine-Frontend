// useFeatureAccess.js
import useUserStore from "./useUserStore";

export function useFeatureAccess() {
  const { checkFeatureAccess, getFeatureLimit, userPlan } = useUserStore();

  return {
    canUseFeature: (featureKey) => checkFeatureAccess(featureKey),
    getFeatureLimit: (featureKey) => getFeatureLimit(featureKey),
    isPremiumUser: !!userPlan && userPlan.name !== "free",
    planName: userPlan?.name || "free",
  };
}
