import { NextResponse } from "next/server";
import { getUnreadNotificationCount } from "@/actions/notification.action";

export async function GET() {
  const count = await getUnreadNotificationCount();
  return NextResponse.json({ count });
}
