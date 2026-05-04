"use client";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import LessonComments from "./LessonComments";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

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
              {!lesson?.url && (
                <span className="text-sm text-destructive">{t("SuperTeachers.ShowSuperTeachers.noVideoAvailable")}</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex gap-4 text-sm text-muted-foreground">
                <span className={cn("flex items-center gap-1", lesson?.cards_count ===0 && "text-destructive")}>
                  <Icon icon="heroicons:square-3-stack-3d" className="w-5 h-5" />
                  {lesson?.cards_count} {t("SuperTeachers.ShowSuperTeachers.cards")}
                </span>
                <span className={cn("flex items-center gap-1", lesson?.reasoning_cards_count ===0 && "text-destructive")}>
                  <Icon icon="heroicons:light-bulb" className="w-5 h-5" />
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
