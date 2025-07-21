import dynamic from "next/dynamic";

const StudentsOnKampus = dynamic(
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
