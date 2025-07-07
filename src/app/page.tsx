import { getDbUserId } from "@/actions/user.action";
import StudentsOnKampus from "@/components/StudentsOnKampus";
import { currentUser } from "@clerk/nextjs/server";
import PostsList from "@/components/PostsList";

export default async function Home() {
  const user = await currentUser();
  const dbUserId = await getDbUserId();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
      <div className="lg:col-span-6">
        <PostsList dbUserId={dbUserId} isAuthenticated={!!user} />
      </div>
      <div className="hidden lg:block lg:col-span-4 sticky top-20">
        <StudentsOnKampus />
      </div>
    </div>
  );
}
