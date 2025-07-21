"use client";
import { BellIcon, HomeIcon, UserIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { SignInButton, UserButton, useUser } from "@clerk/nextjs";
import ModeToggle from "./ModeToggle";
import UserSearch from "./UserSearch";

import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

function DesktopNavbar() {
  const { user } = useUser();
  const { data, mutate } = useSWR("/api/unread-notifications", fetcher, {
    refreshInterval: 30000,
    dedupingInterval: 30000,
  });
  const unreadCount = data?.count || 0;

  if (!user) return null; // or a loading spinner

  return (
    <div className="hidden md:flex items-center space-x-4">
      <ModeToggle />
      <Button variant="ghost" className="flex items-center gap-2" asChild>
        <Link href="/search">
          <SearchIcon className="w-4 h-4" />
          <span className="hidden lg:inline">Search</span>
        </Link>
      </Button>

      <Button variant="ghost" className="flex items-center gap-2" asChild>
        <Link href="/">
          <HomeIcon className="w-4 h-4" />
          <span className="hidden lg:inline">Home</span>
        </Link>
      </Button>

      <>
        <Button
          variant="ghost"
          className="relative flex items-center gap-2"
          asChild
        >
          <Link href="/notifications" className="relative flex items-center">
            <span className="relative">
              <BellIcon className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] rounded-full px-1 py-0 leading-none flex items-center justify-center min-w-[16px] h-[16px]">
                  {unreadCount}
                </span>
              )}
            </span>
            <span className="hidden lg:inline ml-1">Notifications</span>
          </Link>
        </Button>
        <Button variant="ghost" className="flex items-center gap-2" asChild>
          <Link
            href={`/profile/${
              user.username ?? user.emailAddresses[0].emailAddress.split("@")[0]
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span className="hidden lg:inline">Profile</span>
          </Link>
        </Button>
        <UserButton />
      </>
    </div>
  );
}

export default DesktopNavbar;
