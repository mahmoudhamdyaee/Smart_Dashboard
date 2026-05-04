"use client";
import { TabsContent } from "@/components/ui/tabs";
import UnitsList from "./UnitsList";

export default function CoursesTabsContent({ courses }) {
  if (!courses) return null;

  return (
    <>
      {courses?.map((course) => (
        <TabsContent key={course?.id} value={course?.id?.toString()} className="mt-0">
          <UnitsList units={course?.units} />
        </TabsContent>
      ))}
    </>
  );
}
