"use client";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/react";

export default function CoursesTabsList({ courses }) {
  if (!courses) return null;

  return (
    <TabsList className="bg-transparent h-auto p-0 gap-x-4 gap-y-3 justify-start w-full flex-wrap">
      {courses.map((course) => (
        <TabsTrigger
          key={course.id}
          value={course.id.toString()}
          className="px-4 py-2 border border-primary text-primary bg-background hover:bg-primary hover:text-primary-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-md transition-all duration-300 font-medium text-base flex items-center gap-2 shadow-none group"
        >
          <Icon icon="heroicons:book-open" className="h-5 w-5" />
          {course.grade_name}
          <Badge 
            className="ml-2 h-5 text-xs px-2 font-normal bg-default-100 text-default-600 group-data-[state=active]:bg-white/20 group-data-[state=active]:text-white border-none transition-colors"
          >
            {course.units_count}
          </Badge>
        </TabsTrigger>
      ))}
    </TabsList>
  );
}
