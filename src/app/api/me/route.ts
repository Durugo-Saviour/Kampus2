import { currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await currentUser();
  if (!user)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: user.id },
    include: { _count: { select: { followers: true, following: true } } },
  });

  if (!dbUser)
    return NextResponse.json({ error: "User not found" }, { status: 404 });

  return NextResponse.json(dbUser);
}
