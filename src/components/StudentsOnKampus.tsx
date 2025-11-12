import { CheckCircle2, Heart, HeartIcon, Star } from "lucide-react";
import {
  getRandomUsers,
  getUserWithMostFollowers,
  getUserWithMostLikes,
} from "@/actions/user.action";
import { clerkClient } from "@clerk/clerk-sdk-node";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import Link from "next/link";
import { Avatar, AvatarImage } from "./ui/avatar";
import FollowButton from "./FollowButton";

// Define base user type
type User = Awaited<ReturnType<typeof getRandomUsers>>[number];

type UserWithMostFollowers = Awaited<ReturnType<typeof getUserWithMostFollowers>>;
type UserWithMostLikes = NonNullable<Awaited<ReturnType<typeof getUserWithMostLikes>>> & {
  _count?: {
    followers: number;
  };
  followers?: number;
};

// Add type for user with clerkImageUrl
type UserWithClerkImage = User & {
  clerkImageUrl: string;
  _count?: {
    followers: number;
  };
  followers?: number;
  totalLikes?: number;
};

async function StudentsOnKampus() {
  const users = await getRandomUsers();
  const topFollower = await getUserWithMostFollowers();
  const topLikes = await getUserWithMostLikes();

  // Fetch Clerk images for all users in parallel
  const usersWithClerkImage: UserWithClerkImage[] = await Promise.all(
    users.map(async (user) => {
      let clerkImageUrl = user.image || '';
      if (user.clerkId) {
        try {
          const clerkUser = await clerkClient.users.getUser(user.clerkId);
          clerkImageUrl = clerkUser.imageUrl || user.image || '';
        } catch (e) {
          console.error('Error fetching clerk user:', e);
        }
      }
      return { ...user, clerkImageUrl };
    })
  );

  let topFollowerWithClerkImage: UserWithClerkImage | null = null;
  if (topFollower) {
    let clerkImageUrl = topFollower.image || '';
    if (topFollower.clerkId) {
      try {
        const clerkUser = await clerkClient.users.getUser(topFollower.clerkId);
        clerkImageUrl = clerkUser.imageUrl || topFollower.image || '';
      } catch (e) {
        console.error('Error fetching clerk user for top follower:', e);
      }
    }
    topFollowerWithClerkImage = {
      ...topFollower,
      clerkImageUrl,
    };
  }

  let topLikesWithClerkImage: UserWithClerkImage | null = null;
  if (topLikes) {
    let clerkImageUrl = topLikes.image || '';
    if (topLikes.clerkId) {
      try {
        const clerkUser = await clerkClient.users.getUser(topLikes.clerkId);
        clerkImageUrl = clerkUser.imageUrl || topLikes.image || '';
      } catch (e) {
        console.error('Error fetching clerk user for top likes:', e);
      }
    }
    
    // Create a new object with only the properties we need
    const { posts, ...restTopLikes } = topLikes as any;
    
    topLikesWithClerkImage = {
      ...restTopLikes,
      clerkImageUrl,
      totalLikes: topLikes.totalLikes || 0,
      _count: {
        followers: (topLikes as any)._count?.followers || 0
      }
    };
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Suggested Students</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {usersWithClerkImage.length === 0 ? (
              <div className="text-center text-muted-foreground text-sm">
                No New Suggestions Yet.
              </div>
            ) : (
              usersWithClerkImage.map((user) => (
                <div
                  key={user.id}
                  className="flex gap-2 items-center justify-between "
                >
                  <div className="flex items-center gap-1">
                    <Link href={`/profile/${user.username}`}>
                      <Avatar>
                        <AvatarImage
                          src={
                            (user as any).clerkImageUrl ||
                            user.image ||
                            "/avatar.png"
                          }
                        />
                      </Avatar>
                    </Link>
                    <div className="text-xs">
                      <Link
                        href={`/profile/${user.username}`}
                        className="font-medium cursor-pointer"
                      >
                        {user.name}
                      </Link>
                      <p className="text-muted-foreground">@{user.username}</p>
                      <p className="text-muted-foreground">
                        {user._count.followers} followers
                      </p>
                    </div>
                  </div>
                  <FollowButton userId={user.id} />
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* User with most followers */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-1">
            Star Student
            <Star className="w-5 h-5 text-yellow-400 ml-1 fill-current align-middle" />
          </CardTitle>
        </CardHeader>

        <CardContent>
          {topFollowerWithClerkImage ? (
            <div className="flex items-center gap-2">
              <Link href={`/profile/${topFollowerWithClerkImage.username}`}>
                <Avatar>
                  <AvatarImage
                    src={
                      (topFollowerWithClerkImage as any).clerkImageUrl ||
                      topFollowerWithClerkImage.image ||
                      "/avatar.png"
                    }
                  />
                </Avatar>
              </Link>
              <div>
                <Link
                  href={`/profile/${topFollowerWithClerkImage.username}`}
                  className="font-medium flex items-center gap-1"
                >
                  {topFollowerWithClerkImage.name}
                  <Star className="w-5 h-5 text-yellow-400 fill-current" />
                </Link>
                <p className="text-muted-foreground">
                  @{topFollowerWithClerkImage.username}
                </p>
                <p className="text-muted-foreground">
                  {(topFollowerWithClerkImage as any)._count.followers}{" "}
                  followers
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center text-muted-foreground text-sm py-4">
              No most followed student yet
            </div>
          )}
        </CardContent>
      </Card>

      {/* User with most likes */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>
            Fan Favorite{" "}
            <Heart className="inline w-5 h-5 text-red-600 ml-1 fill-current align-middle -mt-1" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          {topLikesWithClerkImage ? (
            <div className="flex items-center gap-2">
              <Link href={`/profile/${topLikesWithClerkImage.username}`}>
                <Avatar>
                  <AvatarImage
                    src={
                      (topLikesWithClerkImage as any).clerkImageUrl ||
                      topLikesWithClerkImage.image ||
                      "/avatar.png"
                    }
                  />
                </Avatar>
              </Link>
              <div>
                <Link
                  href={`/profile/${topLikesWithClerkImage.username}`}
                  className="font-medium flex items-center gap-1"
                >
                  {topLikesWithClerkImage.name}
                  <HeartIcon className="w-5 h-5 text-red-600 fill-current" />
                </Link>
                <p className="text-muted-foreground">
                  @{topLikesWithClerkImage.username}
                </p>
                <p className="text-muted-foreground">
                  {(topLikesWithClerkImage as any).totalLikes} likes
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center text-muted-foreground text-sm py-4">
              No most liked user yet
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

export default StudentsOnKampus;
