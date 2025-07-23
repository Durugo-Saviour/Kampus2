"use server";

import prisma from "@/lib/prisma";
import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { clerkClient } from "@clerk/clerk-sdk-node";

export async function syncUser() {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) return;

    // Try finding by Clerk ID first
    let existingUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (existingUser) {
      // If the image has changed, update it and updatedAt
      if (existingUser.image !== user.imageUrl) {
        return await prisma.user.update({
          where: { clerkId: userId },
          data: {
            image: user.imageUrl,
            updatedAt: new Date(),
          },
        });
      }
      return existingUser;
    }

    // If not found, check if user with same email already exists
    const email = user.emailAddresses[0].emailAddress;

    existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      // If same email exists, update that record with new Clerk ID
      return await prisma.user.update({
        where: { email },
        data: {
          clerkId: userId, // Link new Clerk ID to existing record
          name: `${user.firstName || ""} ${user.lastName || ""}`,
          username: user.username ?? email.split("@")[0], // Keep existing username
          image: user.imageUrl,
          updatedAt: new Date(),
        },
      });
    }

    // If totally new user, create
    const dbUser = await prisma.user.create({
      data: {
        clerkId: userId,
        name: `${user.firstName || ""} ${user.lastName || ""}`,
        username: user.username ?? email.split("@")[0],
        email,
        image: user.imageUrl,
      },
    });

    return dbUser;
  } catch (error) {
    console.error("Error in syncUser", error);
  }
}

export async function getUserByClerkId(clerkId: string) {
  return prisma.user.findUnique({
    where: {
      clerkId,
    },
    include: {
      _count: {
        select: {
          followers: true,
          following: true,
          posts: true,
        },
      },
    },
  });
}

export async function getDbUserId() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return null;

  const user = await syncUser(); // Ensures DB entry is created or updated
  return user?.id ?? null;
}

export async function getRandomUsers() {
  try {
    const userId = await getDbUserId();

    if (!userId) return [];

    // get 3 random users exclude ourselves & users that we already follow
    const randomUsers = await prisma.user.findMany({
      where: {
        AND: [
          { NOT: { id: userId } },
          {
            NOT: {
              followers: {
                some: {
                  followerId: userId,
                },
              },
            },
          },
        ],
      },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        clerkId: true,
        _count: {
          select: {
            followers: true,
          },
        },
      },
      take: 3,
    });

    // Attach clerkImageUrl for each user
    const usersWithClerkImage = await Promise.all(
      randomUsers.map(async (user) => {
        let clerkImageUrl = user.image;
        if (user.clerkId) {
          try {
            const clerkUser = await clerkClient.users.getUser(user.clerkId);
            clerkImageUrl = clerkUser.imageUrl || user.image;
          } catch {}
        }
        return { ...user, clerkImageUrl };
      })
    );

    return usersWithClerkImage;
  } catch (error) {
    console.log("Error fetching random users", error);
    return [];
  }
}

export async function toggleFollow(targetUserId: string) {
  try {
    const userId = await getDbUserId();

    if (!userId) return;

    if (userId === targetUserId) throw new Error("You cannot follow yourself");

    const existingFollow = await prisma.follows.findUnique({
      where: {
        followerId_followingId: {
          followerId: userId,
          followingId: targetUserId,
        },
      },
    });

    if (existingFollow) {
      // unfollow
      await prisma.$transaction([
        prisma.follows.delete({
          where: {
            followerId_followingId: {
              followerId: userId,
              followingId: targetUserId,
            },
          },
        }),
        prisma.notification.create({
          data: {
            type: "UNFOLLOW",
            userId: targetUserId, // user being unfollowed
            creatorId: userId, // user who unfollowed
          },
        }),
      ]);
    } else {
      // follow
      await prisma.$transaction([
        prisma.follows.create({
          data: {
            followerId: userId,
            followingId: targetUserId,
          },
        }),

        prisma.notification.create({
          data: {
            type: "FOLLOW",
            userId: targetUserId, // user being followed
            creatorId: userId, // user following
          },
        }),
      ]);
    }

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.log("Error in toggleFollow", error);
    return { success: false, error: "Error toggling follow" };
  }
}

export async function searchUsers(query: string) {
  if (!query.trim()) return [];
  const users = await prisma.user.findMany({
    where: {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { username: { contains: query, mode: "insensitive" } },
      ],
    },
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
      clerkId: true,
      updatedAt: true,
    },
    take: 10,
  });

  // Attach clerkImageUrl for each user
  const usersWithClerkImage = await Promise.all(
    users.map(async (user) => {
      let clerkImageUrl = user.image;
      if (user.clerkId) {
        try {
          const clerkUser = await clerkClient.users.getUser(user.clerkId);
          clerkImageUrl = clerkUser.imageUrl || user.image;
        } catch {}
      }
      return { ...user, clerkImageUrl };
    })
  );

  return usersWithClerkImage;
}

export async function getUserWithMostFollowers() {
  const user = await prisma.user.findFirst({
    orderBy: {
      followers: { _count: "desc" },
    },
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
      clerkId: true,
      _count: { select: { followers: true } },
    },
  });

  // If there are no users or the top user has 0 followers, return null
  if (!user || user._count.followers === 0) return null;

  // Attach clerkImageUrl
  let clerkImageUrl = user.image;
  if (user.clerkId) {
    try {
      const clerkUser = await clerkClient.users.getUser(user.clerkId);
      clerkImageUrl = clerkUser.imageUrl || user.image;
    } catch {}
  }

  return { ...user, clerkImageUrl };
}

export async function getUserWithMostLikes() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
      clerkId: true,
      posts: {
        select: {
          _count: { select: { likes: true } },
        },
      },
    },
  });

  if (!users.length) return null;

  let topUser = null;
  let maxLikes = -1;

  for (const user of users) {
    const totalLikes = user.posts.reduce(
      (sum: number, post: any) => sum + (post._count.likes || 0),
      0
    );
    if (totalLikes > maxLikes) {
      maxLikes = totalLikes;
      topUser = { ...user, totalLikes };
    }
  }

  // If no user has any likes, return null
  if (!topUser || topUser.totalLikes === 0) return null;

  // Attach clerkImageUrl
  let clerkImageUrl = topUser.image;
  if (topUser.clerkId) {
    try {
      const clerkUser = await clerkClient.users.getUser(topUser.clerkId);
      clerkImageUrl = clerkUser.imageUrl || topUser.image;
    } catch {}
  }

  return { ...topUser, clerkImageUrl };
}

export async function getTotalLikesForUser(userId: string) {
  // Get all posts by the user and sum their likes
  const posts = await prisma.post.findMany({
    where: { authorId: userId },
    select: { _count: { select: { likes: true } } },
  });
  return posts.reduce((sum, post) => sum + (post._count.likes || 0), 0);
}

// Returns a map of userId => true/false for following
export async function getFollowingMap(
  userIds: string[]
): Promise<Record<string, boolean>> {
  const userId = await getDbUserId();
  if (!userId || !userIds.length) return {};
  const follows = await prisma.follows.findMany({
    where: {
      followerId: userId,
      followingId: { in: userIds },
    },
    select: { followingId: true },
  });
  const followingSet = new Set(follows.map((f) => f.followingId));
  const result: Record<string, boolean> = {};
  for (const id of userIds) {
    result[id] = followingSet.has(id);
  }
  return result;
}
