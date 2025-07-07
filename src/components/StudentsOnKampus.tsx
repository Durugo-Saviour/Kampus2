import { CheckCircle2, Heart, Star } from "lucide-react";
import {
  getRandomUsers,
  getUserWithMostFollowers,
  getUserWithMostLikes,
} from "@/actions/user.action";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import Link from "next/link";
import { Avatar, AvatarImage } from "./ui/avatar";
import FollowButton from "./FollowButton";

async function StudentsOnKampus() {
  const users = await getRandomUsers();
  const topFollower = await getUserWithMostFollowers();
  const topLikes = await getUserWithMostLikes();

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Suggested Students</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.length === 0 ? (
              <div className="text-center text-muted-foreground text-sm">
                No New Suggestions Yet.
              </div>
            ) : (
              users.map((user) => (
                <div
                  key={user.id}
                  className="flex gap-2 items-center justify-between "
                >
                  <div className="flex items-center gap-1">
                    <Link href={`/profile/${user.username}`}>
                      <Avatar>
                        <AvatarImage src={user.image ?? "/avatar.png"} />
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
          <CardTitle>
            Star Student{" "}
            <Star className="inline w-5 h-5 text-yellow-400 ml-1 fill-current" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          {topFollower ? (
            <div className="flex items-center gap-2">
              <Link href={`/profile/${topFollower.username}`}>
                <Avatar>
                  <AvatarImage src={topFollower.image ?? "/avatar.png"} />
                </Avatar>
              </Link>
              <div>
                <Link
                  href={`/profile/${topFollower.username}`}
                  className="font-medium flex items-center gap-1"
                >
                  {topFollower.name}
                  <CheckCircle2 className="w-4 h-4 text-blue-500 ml-1" />
                </Link>
                <p className="text-muted-foreground">@{topFollower.username}</p>
                <p className="text-muted-foreground">
                  {topFollower._count.followers} followers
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
            <Heart className="inline w-4 h-4 text-red-600 ml-1 fill-current align-middle -mt-1" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          {topLikes ? (
            <div className="flex items-center gap-2">
              <Link href={`/profile/${topLikes.username}`}>
                <Avatar>
                  <AvatarImage src={topLikes.image ?? "/avatar.png"} />
                </Avatar>
              </Link>
              <div>
                <Link
                  href={`/profile/${topLikes.username}`}
                  className="font-medium flex items-center gap-1"
                >
                  {topLikes.name}
                  <CheckCircle2 className="w-4 h-4 text-blue-500 ml-1" />
                </Link>
                <p className="text-muted-foreground">@{topLikes.username}</p>
                <p className="text-muted-foreground">
                  {topLikes.totalLikes} likes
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
