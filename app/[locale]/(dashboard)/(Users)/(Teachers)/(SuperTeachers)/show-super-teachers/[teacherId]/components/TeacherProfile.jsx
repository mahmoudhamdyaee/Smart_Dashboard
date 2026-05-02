"use client";
import { Icon } from "@iconify/react";
import { Card, CardContent } from "@/components/ui/card";

export default function TeacherProfile({ teacherDetails }) {
  if (!teacherDetails) return null;

  return (
    <Card>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-default-900">
            {teacherDetails?.name}
          </h1>
          <div className="flex flex-wrap gap-6 text-base text-default-500">
            <span className="flex items-center gap-1.5">
              <Icon
                icon="heroicons:envelope"
                className="size-5 text-primary"
              />
              {teacherDetails?.email}
            </span>
            <span className="flex items-center gap-1.5">
              <Icon icon="heroicons:phone" className="h-5 w-5 text-primary" />
              {teacherDetails?.phone}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
