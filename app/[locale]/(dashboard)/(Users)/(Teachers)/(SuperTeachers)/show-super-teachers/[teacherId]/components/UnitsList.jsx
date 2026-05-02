"use client";
import LessonsList from "./LessonsList";
import { useTranslations } from "next-intl";

export default function UnitsList({ units }) {
  const t = useTranslations();
  if (!units || units.length === 0) {
    return (
      <div className="text-center py-20 border border-dashed rounded-lg">
        <p className="text-muted-foreground text-base">{t("SuperTeachers.ShowSuperTeachers.noUnits")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {units.map((unit, uIdx) => (
        <div key={unit.id} className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full border flex items-center justify-center text-sm font-bold text-foreground/90">
              {uIdx + 1}
            </div>
            <h3 className="text-xl font-bold text-foreground/90">{unit?.title}</h3>
            <span className="text-base text-muted-foreground">
              ({unit?.lessons?.length || 0} {t("SuperTeachers.ShowSuperTeachers.lessons")})
            </span>
          </div>
          <LessonsList lessons={unit?.lessons} />
        </div>
      ))}
    </div>
  );
}
