import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Clerk sends a `user.deleted` event
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const clerkId = body.data.id;

    if (!clerkId) {
      return NextResponse.json({ error: "No Clerk ID found" }, { status: 400 });
    }

    // Find user in your DB
    const user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      return NextResponse.json({
        message: "User not found in DB (already deleted?)",
      });
    }

    const userId = user.id;

    // Clean up all related data
    await prisma.$transaction([
      prisma.like.deleteMany({ where: { userId } }),
      prisma.notification.deleteMany({
        where: {
          OR: [{ userId }, { creatorId: userId }],
        },
      }),
      prisma.follows.deleteMany({
        where: {
          OR: [{ followerId: userId }, { followingId: userId }],
        },
      }),
      prisma.comment.deleteMany({ where: { authorId: userId } }),
      prisma.post.deleteMany({ where: { authorId: userId } }),
      prisma.user.delete({ where: { id: userId } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 });
  }
}
