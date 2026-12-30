"use client";
import { Icon } from "@iconify/react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function TeacherProfile({ teacherDetails }) {
  if (!teacherDetails) return null;

  return (
    <Card>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-default-900">
              {teacherDetails?.name}
            </h1>
            {teacherDetails?.course_name && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-primary/10 text-primary rounded-md">
                <Icon icon="heroicons:academic-cap" className="size-4" />
                {teacherDetails.course_name}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-6 text-base text-default-500">
            <span className="flex items-center gap-1.5">
              <Icon icon="heroicons:envelope" className="size-5 text-primary" />
              {teacherDetails?.email}
            </span>
            <span className="flex items-center gap-1.5">
              <Icon icon="heroicons:phone" className="size-5 text-primary" />
              <span>{teacherDetails?.phone}</span>
            </span>
            {(teacherDetails?.payment_link ||
              teacherDetails?.payment_method) && (
              <span className="flex flex-wrap items-center gap-1.5">
                <Icon
                  icon="heroicons:credit-card"
                  className="size-5 text-primary"
                />
                {teacherDetails?.payment_link &&
                  (/^https?:\/\//i.test(teacherDetails.payment_link) ||
                  /^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(
                    teacherDetails.payment_link,
                  ) ? (
                    <a
                      href={
                        /^https?:\/\//i.test(teacherDetails.payment_link)
                          ? teacherDetails.payment_link
                          : `https://${teacherDetails.payment_link}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium hover:underline inline-flex items-center gap-1 break-all"
                    >
                      <span>{teacherDetails.payment_link}</span>
                    </a>
                  ) : (
                    <span className="font-medium text-default-700 dark:text-default-200">
                      {teacherDetails.payment_link}
                    </span>
                  ))}
                {teacherDetails?.payment_method && (
                  <Badge variant="soft" color="info" className="text-xs">
                    {teacherDetails.payment_method}
                  </Badge>
                )}
              </span>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
