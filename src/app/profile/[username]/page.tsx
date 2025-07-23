import {
  getProfileByUsername,
  getUserLikedPosts,
  getUserPosts,
  isFollowing,
} from "@/actions/profile.action";
import {
  getUserWithMostFollowers,
  getUserWithMostLikes,
} from "@/actions/user.action";
import { notFound } from "next/navigation";
import ProfilePageClient from "./ProfilePageClient";

export async function generateMetadata({
  params,
}: {
  params: { username: string };
}) {
  const user = await getProfileByUsername(params.username);
  if (!user) return;

  return {
    title: `${user.name ?? user.username}`,
    description: user.bio || `Check out ${user.username}'s profile.`,
  };
}

export default async function ProfilePage({
  params,
}: {
  params: { username: string };
}) {
  const user = await getProfileByUsername(params.username);
  if (!user) notFound();

  const posts = await getUserPosts(user.id);
  const likedPosts = await getUserLikedPosts(user.id);
  const following = await isFollowing(user.id);
  const mostFollowedUserId = await getUserWithMostFollowers();
  const mostLikedUserId = await getUserWithMostLikes();

  // If user has a clerkId, fetch the latest image from Clerk
  let clerkImageUrl = user?.image;
  if (user?.clerkId) {
    try {
      const { clerkClient } = await import("@clerk/clerk-sdk-node");
      const clerkUser = await clerkClient.users.getUser(user.clerkId);
      clerkImageUrl = clerkUser.imageUrl || user.image;
    } catch (e) {}
  }

  return (
    <ProfilePageClient
      user={{ ...user, clerkImageUrl }}
      posts={posts}
      likedPosts={likedPosts}
      isFollowing={following}
      mostFollowedUserId={mostFollowedUserId?.id}
      mostLikedUserId={mostLikedUserId?.id}
    />
  );
}
