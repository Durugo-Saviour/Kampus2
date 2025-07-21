"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, SearchIcon } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import FollowButton from "@/components/FollowButton";
import { useUser } from "@clerk/nextjs";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { user: authUser } = useUser();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const res = await fetch(`/api/search-users?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    setResults(data);
    setLoading(false);
  };

  return (
    <div className="max-w-xl mx-auto px-2 py-8">
      <Card className="mb-6 sticky top-0 z-10 bg-background/80 dark:bg-[#18181b]/80 backdrop-blur shadow-none border-b dark:border-zinc-800">
        <CardContent className="p-4">
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find students..."
              className="pr-10 rounded-full bg-muted/40 dark:bg-zinc-900 border-none shadow-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            <button
              type="submit"
              title="Search"
              className="p-2 rounded-full bg-primary text-white hover:bg-primary/90 dark:bg-primary dark:text-white transition"
            >
              <SearchIcon className="w-5 h-5 text-white dark:text-zinc-200" />
            </button>
          </form>
        </CardContent>
      </Card>
      <Card className="border shadow-lg bg-popover dark:bg-[#18181b] dark:border-zinc-800">
        <CardHeader>
          <CardTitle className="text-lg text-foreground dark:text-white">
            {query.trim() ? "Results" : "Search Students"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-border dark:divide-zinc-800">
          {loading ? (
            <div className="p-8 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-primary dark:text-primary" />
            </div>
          ) : results.length > 0 ? (
            results.map((user) => (
              <div
                key={user.id}
                className="flex items-center gap-3 px-4 py-4 hover:bg-accent/60 dark:hover:bg-zinc-800 transition group"
              >
                <Link
                  href={`/profile/${user.username}`}
                  className="flex items-center gap-3 flex-1 min-w-0"
                >
                  <Avatar className="w-12 h-12 border dark:border-zinc-700">
                    <AvatarImage src={user.image || "/avatar.png"} />
                  </Avatar>
                  <div className="min-w-0">
                    <div className="font-semibold text-base truncate group-hover:text-primary transition-colors text-foreground dark:text-white">
                      {user.name}
                    </div>
                    <div className="text-xs text-muted-foreground dark:text-zinc-400 truncate">
                      @{user.username}
                    </div>
                  </div>
                </Link>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-muted-foreground dark:text-zinc-400 text-sm">
              {query.trim()
                ? "No student found."
                : "Type to search for students."}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
