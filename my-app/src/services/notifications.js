import { getApiData, patchApiData } from "./apiClient";

export const listNotifications = async () => {
  const notifications = await getApiData("/notifications");
  if (!Array.isArray(notifications)) {
    throw new Error("The notifications API returned invalid data.");
  }
  return notifications;
};

export const markNotificationsRead = () =>
  patchApiData("/notifications/read", {});
