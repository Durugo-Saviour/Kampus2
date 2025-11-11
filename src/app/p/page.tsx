import nextDynamic from "next/dynamic";

// This page relies on server-side user context (headers/auth) via
// StudentsOnKampus. Mark it as dynamic so Next doesn't try to statically
// prerender it at build-time and surface "used headers" errors.
export const dynamic = "force-dynamic";

const StudentsOnKampus = nextDynamic(
  () => import("@/components/StudentsOnKampus"),
  { ssr: false }
);

export default function ActivityPage() {
  return (
    <div className="block md:hidden p-4">
      <StudentsOnKampus />
    </div>
  );
}
