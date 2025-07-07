"use client";

import { useRef, useEffect } from "react";
import useSWRInfinite from "swr/infinite";
import PostCard from "./PostCard";
import { Loader2 } from "lucide-react";
import CreatePost from "./CreatePost";

const PAGE_SIZE = 8;
const getKey = (pageIndex: number, previousPageData: any[] | null) => {
  if (previousPageData && !previousPageData.length) return null; // reached the end
  return `/api/posts?page=${pageIndex + 1}&limit=${PAGE_SIZE}`;
};

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function PostsList({
  dbUserId,
  isAuthenticated,
}: {
  dbUserId: string | null;
  isAuthenticated?: boolean;
}) {
  const { data, size, setSize, isLoading, isValidating, mutate } =
    useSWRInfinite(getKey, fetcher, {
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
    });

  const posts = data ? [].concat(...data) : [];
  const lastPage = data ? data[data.length - 1] : [];
  const isEmpty = posts.length === 0;
  const isReachingEnd =
    isEmpty ||
    (lastPage && Array.isArray(lastPage) && lastPage.length < PAGE_SIZE);

  // Infinite scroll logic
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const lastRequestedPage = useRef(size);

  useEffect(() => {
    if (isReachingEnd) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          !isValidating &&
          lastRequestedPage.current === size
        ) {
          setSize(size + 1);
          lastRequestedPage.current = size + 1;
        }
      },
      { threshold: 1 }
    );
    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }
    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
      }
    };
  }, [size, setSize, isReachingEnd, isValidating]);

  useEffect(() => {
    // Reset lastRequestedPage if size decreases (e.g., on refresh)
    lastRequestedPage.current = size;
  }, [size]);

  return (
    <div>
      {isAuthenticated && <CreatePost onPostCreated={() => mutate()} />}
      <div className="space-y-6">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="animate-spin w-6 h-6 text-gray-400" />
          </div>
        ) : Array.isArray(posts) && posts.length > 0 ? (
          posts.map((post: any) => (
            <PostCard
              key={post.id}
              post={post}
              dbUserId={dbUserId}
              mutatePosts={() => mutate()}
            />
          ))
        ) : !isLoading && !isValidating ? (
          <div className="text-gray-400 text-center py-8">No more posts</div>
        ) : null}
      </div>
      {/* Infinite scroll trigger */}
      <div ref={loadMoreRef} className="flex justify-center mt-4 min-h-8">
        {isValidating && !isReachingEnd && !isLoading ? (
          <Loader2 className="animate-spin w-4 h-4" />
        ) : isReachingEnd ? (
          <span className="text-gray-400">No more posts</span>
        ) : null}
      </div>
    </div>
  );
}
