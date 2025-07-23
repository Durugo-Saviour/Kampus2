"use client";

import { useState, useRef, useEffect } from "react";
import { Input } from "./ui/input";
import { SearchIcon, X, Loader2 } from "lucide-react"; // Add Loader2
import Link from "next/link";

export default function UserSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileInput, setShowMobileInput] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
        setShowMobileInput(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    setLoading(true);
    setShowDropdown(true);
    const res = await fetch(`/api/search-users?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    setResults(data);
    setLoading(false);
  };

  // Show input on icon click (mobile)
  const handleIconClick = () => {
    setShowMobileInput(true);
    setTimeout(() => {
      setShowDropdown(!!query);
    }, 100);
  };

  return (
    <div
      className="relative w-full sm:w-64 max-w-full mx-auto"
      ref={dropdownRef}
    >
      {/* Desktop: always show input */}
      <form onSubmit={handleSearch} className="hidden sm:flex items-center">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query && setShowDropdown(true)}
          placeholder="Find students..."
          className="pr-10 rounded-full"
        />
        <button
          type="submit"
          title="Search"
          className="absolute right-3 top-2 text-muted-foreground hover:text-primary"
        >
          <SearchIcon className="w-5 h-5" />
        </button>
      </form>

      {/* Mobile: show only icon, then input on click */}
      <div className="sm:hidden">
        {!showMobileInput ? (
          <button
            type="button"
            aria-label="Open search"
            onClick={handleIconClick}
            className="p-2"
          >
            <SearchIcon className="w-5 h-5 text-muted-foreground" />
          </button>
        ) : (
          <form
            onSubmit={handleSearch}
            className="relative flex items-center w-full"
          >
            <Input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => query && setShowDropdown(true)}
              placeholder="Find students..."
              className="pr-10 rounded-full shadow bg-background h-7 text-sm w-full"
            />
            <button
              type="submit"
              title="Search"
              className="absolute right-2 top-1.4 text-muted-foreground hover:text-primary"
            >
              <SearchIcon className="w-5 h-5" />
            </button>
          </form>
        )}
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div
          className="
        absolute 
        left-1/2 
        -translate-x-1/2 
        mt-2 
        w-screen 
        max-w-xs 
        sm:left-0 sm:translate-x-0 sm:w-full 
        bg-popover 
        border border-border 
        rounded-lg 
        shadow-lg 
        z-50 
        max-h-64 
        overflow-y-auto
        user-search-dropdown
    "
        >
          {loading ? (
            <div className="p-4 flex items-center justify-center">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
          ) : results.length > 0 ? (
            results.map((user) => (
              <Link
                key={user.id}
                href={`/profile/${user.username}`}
                className="flex items-center gap-3 px-4 py-2 hover:bg-muted transition rounded-lg"
                onClick={() => {
                  setShowDropdown(false);
                  setShowMobileInput(false);
                  setQuery("");
                }}
              >
                <img
                  src={
                    user.clerkImageUrl
                      ? `${user.clerkImageUrl}?cb=${user.updatedAt}`
                      : user.image || "/avatar.png"
                  }
                  alt={user.name}
                  className="w-8 h-8 rounded-full border"
                />
                <div>
                  <div className="font-medium">{user.name}</div>
                  <div className="text-xs text-muted-foreground">
                    @{user.username}
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="p-4 text-center text-muted-foreground text-sm">
              No student found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
