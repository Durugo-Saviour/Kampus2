import { searchUsers } from "@/actions/user.action";
import { clerkClient } from "@clerk/clerk-sdk-node";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const users = await searchUsers(q);

  // Fetch Clerk images for all users in parallel
  const usersWithClerkImage = await Promise.all(
    users.map(async (user) => {
      let clerkImageUrl = user.image;
      if (user.clerkId) {
        try {
          const clerkUser = await clerkClient.users.getUser(user.clerkId);
          clerkImageUrl = clerkUser.imageUrl || user.image;
        } catch (e) {
          // fallback to DB image
        }
      }
      return { ...user, clerkImageUrl };
    })
  );

  return NextResponse.json(usersWithClerkImage, {
    headers: { "Cache-Control": "no-store" },
  });
}
