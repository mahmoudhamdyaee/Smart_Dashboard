"use client";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import CommentsList from "./CommentsList";

export default function LessonComments({ lesson }) {
  const t = useTranslations();
  const locale = t('locale');
  const hasComments = (lesson?.comments_count || 0) > 0;

  if (!hasComments) {
    return (
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Icon icon="heroicons:chat-bubble-left-right" className="h-4 w-4" />
        {lesson?.comments_count} {t("SuperTeachers.ShowSuperTeachers.comments")}
      </div>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="flex items-center gap-1 text-sm text-primary hover:underline">
          <Icon icon="heroicons:chat-bubble-left-right" className="h-4 w-4" />
          {lesson?.comments_count} {t("SuperTeachers.ShowSuperTeachers.comments")}
        </button>
      </DialogTrigger>
      <DialogContent size="lg" dir={locale === 'en' ? 'ltr' : 'rtl'}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon icon="heroicons:chat-bubble-left-right" className="h-5 w-5 text-primary" />
            {t("SuperTeachers.ShowSuperTeachers.commentsList")} - {lesson?.title}
          </DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto pr-2">
          <CommentsList comments={lesson?.comments} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
