"use client";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import LessonComments from "./LessonComments";
import { Card } from "@/components/ui/card";

export default function LessonsList({ lessons }) {
  const t = useTranslations();
  if (!lessons || lessons?.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4">
      {lessons?.map((lesson) => (
        <Card key={lesson?.id} className="p-4 border rounded-lg hover:border-primary/50 transition-colors">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold text-foreground/90">{lesson?.title}</span>
                {lesson?.is_free && (
                  <Badge variant="outline" color="success" className="text-xs px-2 h-5 border-success text-success">
                    {t("SuperTeachers.ShowSuperTeachers.free")}
                  </Badge>
                )}
              </div>
              {lesson?.url && (
                <a 
                  href={lesson?.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-primary flex items-center gap-1 hover:underline w-fit"
                >
                  <Icon icon="heroicons:play" className="h-4 w-4" />
                  {t("SuperTeachers.ShowSuperTeachers.watchLesson")}
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Icon icon="heroicons:square-3-stack-3d" className="h-4 w-4" />
                  {lesson?.cards_count} {t("SuperTeachers.ShowSuperTeachers.cards")}
                </span>
                <span className="flex items-center gap-1">
                  <Icon icon="heroicons:light-bulb" className="h-4 w-4" />
                  {lesson?.reasoning_cards_count} {t("SuperTeachers.ShowSuperTeachers.reasoning")}
                </span>
              </div>
              <LessonComments lesson={lesson} />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
