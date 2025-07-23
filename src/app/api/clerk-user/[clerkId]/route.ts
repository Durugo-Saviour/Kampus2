import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/clerk-sdk-node";

export async function GET(
  req: Request,
  { params }: { params: { clerkId: string } }
) {
  try {
    const user = await clerkClient.users.getUser(params.clerkId);
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      {
        imageUrl: user.imageUrl,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch user" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
