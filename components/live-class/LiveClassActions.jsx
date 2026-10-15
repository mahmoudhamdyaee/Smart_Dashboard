"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import { useLiveClassLinks } from "@/app/[locale]/(dashboard)/(Content)/(OnlinePackage)/hooks/useLiveClassLinks";

export default function LiveClassActions({
  bookingId,
  bookingType = "package_item",
  isGroupPackage = false,
  teacherName = "",
}) {
  const t = useTranslations();
  const { copyTeacherLink, copyStudentLink, isLoading } = useLiveClassLinks();

  const [fetchedIsGroup, setFetchedIsGroup] = useState(null);
  const [knownNoTeacher, setKnownNoTeacher] = useState(false);

  const isGroup =
    fetchedIsGroup !== null ? fetchedIsGroup : Boolean(isGroupPackage);

  const hasNoTeacher =
    knownNoTeacher ||
    !teacherName ||
    teacherName === "---" ||
    teacherName.trim?.() === "";

  const handleCopyTeacher = async () => {
    if (hasNoTeacher) {
      toast.warning(
        t("LiveClassActions.noTeacherAssigned") ||
          "لم يتم تعيين معلم لهذه الحصة بعد",
      );
      return;
    }
    const res = await copyTeacherLink({ bookingId, bookingType });
    if (res?.noTeacher) {
      setKnownNoTeacher(true);
    }
  };

  const handleCopyStudent = async () => {
    const res = await copyStudentLink({ bookingId, bookingType });
    if (res?.isGroupPackage !== undefined) {
      setFetchedIsGroup(res.isGroupPackage);
    }
  };

  return (
    <>
      <DropdownMenuItem
        className="cursor-pointer"
        onClick={handleCopyTeacher}
        disabled={isLoading(bookingId, "teacher")}
      >
        {isLoading(bookingId, "teacher") ? (
          <CircularProgress
            value="50"
            color="primary"
            loading
            size="xs"
            className="w-4 h-4 mx-2"
          />
        ) : (
          <Icon icon="heroicons:clipboard-document" className="h-4 w-4 mx-2" />
        )}
        <span>{t("LiveClassActions.copyTeacherLink")}</span>
      </DropdownMenuItem>

      <DropdownMenuItem
        className="cursor-pointer"
        onClick={handleCopyStudent}
        disabled={isLoading(bookingId, "student")}
      >
        {isLoading(bookingId, "student") ? (
          <CircularProgress
            value="50"
            color="primary"
            loading
            size="xs"
            className="w-4 h-4 mx-2"
          />
        ) : (
          <Icon icon="heroicons:clipboard-document" className="h-4 w-4 mx-2" />
        )}
        <span>{t("LiveClassActions.copyStudentLink")}</span>
        {isGroup && (
          <span className="ltr:ml-auto rtl:mr-auto px-1.5 py-0.5 bg-info/20 text-info text-[10px] rounded font-semibold leading-none">
            {t("OnlinePackageBookings.table.multiple") || "مجموعة"}
          </span>
        )}
      </DropdownMenuItem>
    </>
  );
}
