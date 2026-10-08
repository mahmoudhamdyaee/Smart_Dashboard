"use client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

import { useRouter } from "next/navigation";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

const SubscriptionsPopup = ({
  item,
  locale,
  removeSubscription,
  deleteSubscriptionId,
}) => {
  const t = useTranslations();
  const router = useRouter();
  const [selectedSubId, setSelectedSubId] = useState(null);
  const [subName, setSubName] = useState(null);

  const handleDeleteClick = (subId, subName) => {
    setSelectedSubId(subId);
    setSubName(subName);
  };

  const handleConfirmDelete = async () => {
    if (selectedSubId) {
      await removeSubscription(selectedSubId);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="text-primary border-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300"
        >
          <Icon icon="heroicons:eye" className="h-4 w-4 mx-1" />
          {t("Users.table.viewSubscriptions")}
        </Button>
      </DialogTrigger>
      <DialogContent
        size="2xl"
        className="max-h-[80vh] overflow-y-auto"
        dir={locale === "ar" ? "rtl" : "ltr"}
      >
        <DialogHeader className="flex-row items-center justify-between border-b pb-4">
          <DialogTitle className="text-xl font-bold ps-5">
            {t("Users.table.subscriptionsTitle")} {item.name}
          </DialogTitle>
          <Can permission={permissions.students.subscribe}>
            <Button
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-1"
              onClick={() =>
                router.push(`/${locale}/subscribe-student/${item.id}`)
              }
            >
              <Icon icon="heroicons:plus" className="w-4 h-4" />
              {t("Students.table.ActionCenter.subscribe")}
            </Button>
          </Can>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {item.subscriptions?.length > 0 ? (
            item.subscriptions.map((sub) => (
              <SubscriptionCard
                key={sub.id}
                sub={sub}
                t={t}
                onDelete={handleDeleteClick}
                isDeleting={deleteSubscriptionId === sub.id}
              />
            ))
          ) : (
            <EmptyState t={t} />
          )}
        </div>
      </DialogContent>

      <DeleteConfirmationDialog
        open={selectedSubId}
        onClose={() => setSelectedSubId(null)}
        onConfirm={handleConfirmDelete}
        title={t("Users.modal.removeSubscriptionTitle") + " " + subName}
        description={t("Users.modal.removeSubscriptionDescription")}
        dir={locale === "ar" ? "rtl" : "ltr"}
        defaultToast={false}
        actionText={t("Users.modal.confirm")}
        cancelText={t("Users.modal.cancel")}
        loadingText={t("Users.modal.deleting")}
      />
    </Dialog>
  );
};

const SubscriptionCard = ({ sub, t, onDelete, isDeleting }) => {
  return (
    <Card className="p-3 flex flex-col shadow-sm border-gray-200 hover:border-primary/50 transition-all duration-300">
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <SubscriptionIcon type={sub.type} details={sub.details} />
            <div className="absolute -top-2 -right-2">
              <Badge
                variant="default"
                className={cn(
                  "text-[10px] px-2 py-0 shadow-sm",
                  sub.type === "course"
                    ? "bg-blue-500 hover:bg-blue-600"
                    : "bg-purple-500 hover:bg-purple-600",
                )}
              >
                {sub.type === "course"
                  ? t("Users.table.course")
                  : t("Users.table.package")}
              </Badge>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-default-900 text-lg leading-none">
              {sub.details?.name}
            </h4>
            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
              {sub.details?.grade && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Icon icon="heroicons:book-open" className="w-3.5 h-3.5" />
                  {sub.details.grade}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {isDeleting ? (
            <div className="h-10 w-10 flex items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          ) : (
          <Can permission={permissions.subscriptions.delete}>
            <Button
              variant="ghost"
              size="icon"
              className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full h-10 w-10 transition-colors"
              onClick={() => onDelete(sub.id, sub.details?.name)}
            >
              <Icon icon="heroicons:trash" className="w-5 h-5" />
            </Button>
          </Can>
          )}
        </div>
      </div>

      {sub.type === "package" && <PackageDetails details={sub.details} t={t} />}
    </Card>
  );
};

const SubscriptionIcon = ({ type }) => {
  return (
    <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary/20 transition-colors">
      <Icon
        icon={
          type === "course"
            ? "heroicons:rectangle-group"
            : "heroicons:academic-cap"
        }
        className="w-8 h-8"
      />
    </div>
  );
};

const PackageDetails = ({ details, t }) => {
  if (!details?.courses?.length && !details?.books?.length) return null;

  return (
    <div className="mt-3 pt-2 border-t border-dashed border-default-200 w-full flex flex-col gap-2">
      {details.courses?.length > 0 && (
        <div className="space-y-1.5">
          <h5 className="text-[11px] font-bold text-default-600 flex items-center gap-1.5 px-1">
            <Icon icon="heroicons:play-circle" className="w-3.5 h-3.5" />
            {t("Users.table.includedCourses")} ({details.courses.length})
          </h5>
          <div className="flex flex-wrap gap-1">
            {details.courses.map((course) => (
              <Badge
                key={course.id}
                variant="outline"
                className="bg-default-50 border-default-200 text-default-600 font-medium py-0 px-2 text-[10px] h-5"
              >
                {course.name}
              </Badge>
            ))}
          </div>
        </div>
      )}
      {details.books?.length > 0 && (
        <div className="space-y-1.5">
          <h5 className="text-[11px] font-bold text-default-600 flex items-center gap-1.5 px-1">
            <Icon icon="heroicons:book-open" className="w-3.5 h-3.5" />
            {t("Users.table.includedBooks")} ({details.books.length})
          </h5>
          <div className="flex flex-wrap gap-1">
            {details.books.map((book) => (
              <Badge
                key={book.id}
                variant="outline"
                className="bg-default-50 border-default-200 text-default-600 font-medium py-0 px-2 text-[10px] h-5"
              >
                {book.name}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const EmptyState = ({ t }) => (
  <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed">
    <Icon
      icon="heroicons:inbox"
      className="w-12 h-12 mx-auto text-gray-300 mb-2"
    />
    <p className="text-muted-foreground font-medium">
      {t("Users.table.noSubscriptions")}
    </p>
  </div>
);

export default SubscriptionsPopup;
