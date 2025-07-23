"use server";

import prisma from "@/lib/prisma";
import { getDbUserId } from "./user.action";
import { clerkClient } from "@clerk/clerk-sdk-node";

export async function getNotifications() {
  try {
    const userId = await getDbUserId();
    if (!userId) return [];

    const notifications = await prisma.notification.findMany({
      where: {
        userId,
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
            clerkId: true,
          },
        },
        post: {
          select: {
            id: true,
            content: true,
            image: true,
          },
        },
        comment: {
          select: {
            id: true,
            content: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Attach clerkImageUrl for notification creator
    const notificationsWithClerkImage = await Promise.all(
      notifications.map(async (notification) => {
        let creatorClerkImageUrl = notification.creator.image;
        if (notification.creator.clerkId) {
          try {
            const clerkUser = await clerkClient.users.getUser(
              notification.creator.clerkId
            );
            creatorClerkImageUrl =
              clerkUser.imageUrl || notification.creator.image;
          } catch {}
        }
        return {
          ...notification,
          creator: {
            ...notification.creator,
            clerkImageUrl: creatorClerkImageUrl,
          },
        };
      })
    );

    return notificationsWithClerkImage;
  } catch (error) {
    console.error("Error fetching notifications:", error);
    throw new Error("Failed to fetch notifications");
  }
}

export async function markNotificationsAsRead(notificationIds: string[]) {
  try {
    await prisma.notification.updateMany({
      where: {
        id: {
          in: notificationIds,
        },
      },
      data: {
        read: true,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Error marking notifications as read:", error);
    return { success: false };
  }
}

export async function getUnreadNotificationCount() {
  const userId = await getDbUserId();
  if (!userId) return 0;
  return prisma.notification.count({
    where: {
      userId,
      read: false,
    },
  });
}

export async function clearAllNotifications() {
  const userId = await getDbUserId();
  if (!userId) throw new Error("Not authenticated");
  await prisma.notification.deleteMany({ where: { userId } });
}
