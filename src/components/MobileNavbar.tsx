"use client";

import {
  BellIcon,
  HomeIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  SunIcon,
  UserIcon,
  Star,
  Activity,
  SearchIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useEffect, useState } from "react";
import { useAuth, SignInButton, SignOutButton } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import UserSearch from "./UserSearch";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

function MobileNavbar() {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const { isSignedIn } = useAuth();
  const { theme, setTheme } = useTheme();
  const { user } = useUser();

  const { data } = useSWR("/api/unread-notifications", fetcher, {
    refreshInterval: 30000,
    dedupingInterval: 30000,
  });
  const unreadCount = data?.count || 0;

  if (!user) return null; // or show a loading spinner

  const username =
    user.username ?? user.emailAddresses[0]?.emailAddress.split("@")[0];

  return (
    <div className="flex md:hidden items-center space-x-2">
      <Button variant="ghost" size="icon" asChild>
        <Link href="/search" aria-label="Search">
          <SearchIcon className="w-5 h-5 text-muted-foreground" />
        </Link>
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="mr-2"
      >
        <SunIcon className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <MoonIcon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        <span className="sr-only">Toggle theme</span>
      </Button>

      {/* Notification Bell with badge */}
      <Button variant="ghost" size="icon" asChild className="relative">
        <Link href="/notifications">
          <span className="relative">
            <BellIcon className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] rounded-full px-1 py-0 leading-none flex items-center justify-center min-w-[16px] h-[16px]">
                {unreadCount}
              </span>
            )}
          </span>
        </Link>
      </Button>

      <Sheet open={showMobileMenu} onOpenChange={setShowMobileMenu}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon">
            <MenuIcon className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="w-[300px]">
          <SheetHeader>
            <SheetTitle>Menu</SheetTitle>
          </SheetHeader>
          <nav className="flex flex-col space-y-4 mt-6">
            <Button
              variant="ghost"
              className="flex items-center gap-3 justify-start"
              asChild
              onClick={() => setShowMobileMenu(false)}
            >
              <Link href="/">
                <HomeIcon className="w-4 h-4" />
                Home
              </Link>
            </Button>

            {isSignedIn ? (
              <>
                <Button
                  variant="ghost"
                  className="flex items-center gap-3 justify-start"
                  asChild
                  onClick={() => setShowMobileMenu(false)}
                >
                  <Link href={`/profile/${username}`}>
                    <UserIcon className="w-4 h-4" />
                    Profile
                  </Link>
                </Button>
                {/* Activity Button */}
                <Button
                  variant="ghost"
                  className="flex items-center gap-3 justify-start"
                  asChild
                  onClick={() => setShowMobileMenu(false)}
                >
                  <Link href="/p">
                    <Activity className="w-4 h-4" />
                    Activity
                  </Link>
                </Button>
                <SignOutButton>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-3 justify-start w-full"
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <LogOutIcon className="w-4 h-4" />
                    Logout
                  </Button>
                </SignOutButton>
              </>
            ) : (
              <SignInButton mode="modal">
                <Button variant="default" className="w-full">
                  Sign In
                </Button>
              </SignInButton>
            )}
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default MobileNavbar;
