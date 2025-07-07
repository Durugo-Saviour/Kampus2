import { searchUsers } from "@/actions/user.action";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const users = await searchUsers(q);
  return NextResponse.json(users);
}
