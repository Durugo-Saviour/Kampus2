import { searchUsers, getFollowingMap } from "@/actions/user.action";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const users = await searchUsers(q);
  const userIds = users.map((u) => u.id);
  const followingMap = await getFollowingMap(userIds);
  const usersWithFollowing = users.map((u) => ({
    ...u,
    isFollowing: followingMap[u.id] || false,
  }));
  return NextResponse.json(usersWithFollowing);
}
