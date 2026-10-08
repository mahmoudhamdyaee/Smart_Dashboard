"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import BackendSearchSelect from "@/components/ui/backend-search-select";
import { useOnlineTeachersHook } from "@/app/[locale]/(dashboard)/(Users)/(Teachers)/(OnlineTeachers)/hooks/useOnlineTeachersHook";
import { useDebounce } from "@/hooks/useDebounce";
import { useEffect, useState } from "react";

import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function UpdatingTeacher({
  teacherName,
  isEditTeacher,
  setIsEditTeacher,
  handleSaveTeacher,
  isPending,
}) {
  const t = useTranslations();
  const locale = t("locale");
  const [teacherSearch, setTeacherSearch] = useState("");
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const {
    data: teachers,
    loading: loadingTeachers,
    getData: getTeachers,
  } = useOnlineTeachersHook();

  const debouncedTeacherSearch = useDebounce(teacherSearch, 500);

  useEffect(() => {
    if (isEditTeacher) {
      getTeachers(locale, debouncedTeacherSearch, 1);
    }
  }, [debouncedTeacherSearch, isEditTeacher]);

  return (
    <div className="flex flex-wrap items-center gap-4">
      <span className="font-semibold">
        {t("OnlinePackageBookings.view.TeacherName")}:
      </span>
      <span>{teacherName}</span>
      {isEditTeacher ? (
        <div className="flex items-center gap-2">
          <BackendSearchSelect
            label="Teacher"
            placeholder={t("OnlinePackageBookings.view.TeacherName")}
            options={teachers || []}
            loading={loadingTeachers}
            onSearchChange={(val) => {
              setTeacherSearch(val);
            }}
            onValueChange={(val) => setSelectedTeacherId(val)}
          />
          <div className="flex gap-2">
            <Can permission={permissions.onlinePackageBookings.assignTeacher}>
              <Button
                size="sm"
                onClick={() => handleSaveTeacher(selectedTeacherId)}
                disabled={!selectedTeacherId || isPending}
              >
                {isPending ? (
                  <Icon icon="line-md:loading-twotone-loop" className="h-4 w-4" />
                ) : (
                  t("OnlinePackageBookings.form.save")
                )}
              </Button>
            </Can>
            <Can permission={permissions.onlinePackageBookings.assignTeacher}>
              <Button
                size="sm"
                variant="destructive"
                disabled={isPending}
                onClick={() => handleSaveTeacher(null)}
              >
                {t("OnlinePackageBookings.view.removeTeacher")}
              </Button>
            </Can>
            <Button
              size="sm"
              variant="outline"
              disabled={isPending}
              onClick={() => {
                setIsEditTeacher(false);
                setSelectedTeacherId("");
              }}
            >
              {t("OnlinePackageBookings.view.cancel") || "Cancel"}
            </Button>
          </div>
        </div>
      ) : (
        <Can permission={permissions.onlinePackageBookings.assignTeacher}>
          <Button
            className="ms-10"
            variant="outline"
            size="sm"
            onClick={() => setIsEditTeacher(true)}
          >
            {t("OnlinePackageBookings.view.edit")}
          </Button>
        </Can>
      )}
    </div>
  );
}
