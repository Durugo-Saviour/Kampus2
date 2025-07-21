"use client";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { Button } from "./ui/button";
import Link from "next/link";
import { Avatar, AvatarImage } from "./ui/avatar";
import { Separator } from "./ui/separator";
import { Heart, Layers, MapPinIcon, Star } from "lucide-react";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

type SidebarProps = {
  mostFollowedUserId?: string;
  mostLikedUserId?: string;
};

function Sidebar({ mostFollowedUserId, mostLikedUserId }: SidebarProps) {
  const { user: authUser } = useUser();
  // Fetch DB user for custom fields
  const { data: user } = useSWR(authUser ? "/api/me" : null, fetcher);

  if (!authUser) return <UnAuthenticatedSidebar />;

  return (
    <div className="sticky top-20">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center">
            <Link
              href={`/profile/${
                authUser.username ??
                authUser.emailAddresses[0]?.emailAddress.split("@")[0]
              }`}
              className="flex flex-col items-center justify-center"
            >
              <Avatar className="w-20 h-20 border-2 ">
                <AvatarImage src={authUser.imageUrl || "/avatar.png"} />
              </Avatar>
              <div className="mt-4 space-y-1">
                <h3 className="font-semibold flex items-center gap-1">
                  {authUser.firstName} {authUser.lastName}
                  {user?.id === mostFollowedUserId && (
                    <span title="Most Followed Student">
                      <Star className="w-5 h-5 text-yellow-400 fill-current" />
                    </span>
                  )}
                  {user?.id === mostLikedUserId && (
                    <span title="Most Liked Student">
                      <Heart className="w-5 h-5 text-red-600 fill-current" />
                    </span>
                  )}
                </h3>
                <p className="text-sm text-muted-foreground">
                  @
                  {authUser.username ??
                    authUser.emailAddresses[0]?.emailAddress.split("@")[0]}
                </p>
              </div>
            </Link>

            <div className="w-full">
              <Separator className="my-4" />
              <div className="flex justify-between">
                <div>
                  <p className="font-medium">
                    {user?._count?.following ?? "-"}
                  </p>
                  <p className="text-xs text-muted-foreground">Following</p>
                </div>
                <Separator orientation="vertical" />
                <div>
                  <p className="font-medium">
                    {user?._count?.followers ?? "-"}
                  </p>
                  <p className="text-xs text-muted-foreground">Followers</p>
                </div>
              </div>
              <Separator className="my-4" />
            </div>

            <div className="w-full space-y-2 text-sm">
              <div className="flex items-center text-muted-foreground">
                <Layers className="w-4 h-4 mr-2" />
                {user?.location || "No level yet"}
              </div>
              <div className="flex items-center text-muted-foreground">
                <MapPinIcon className="w-4 h-4 mr-2 shrink-0" />
                {user?.website || "No university yet"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Sidebar;

const UnAuthenticatedSidebar = () => (
  <div className="sticky top-20">
    <Card>
      <CardHeader>
        <CardTitle className="text-center text-xl font-semibold">
          Welcome Back
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-center text-muted-foreground mb-4">
          Login to access your profile and see what’s happening on kampus.
        </p>
        <SignInButton mode="modal">
          <Button className="w-full" variant="outline">
            Login
          </Button>
        </SignInButton>
        <SignUpButton mode="modal">
          <Button className="w-full mt-2" variant="default">
            Sign Up
          </Button>
        </SignUpButton>
      </CardContent>
    </Card>
  </div>
);
