"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";
import { CircularProgress } from "@/components/ui/progress";

/**
 * Resolves per-subject pricing payload for all selected (grade, course) pairs.
 */
export function buildCourseSalaryPayload(
  selectedGrades = [],
  selectedCourses = [],
  gradeCoursesMap = {},
  courseOverrides = {},
  fallbackCourseIdMap = {},
) {
  const payload = [];
  selectedGrades.forEach((grade) => {
    const gId = grade.grade_id;
    const gradeCourses = gradeCoursesMap[String(gId)] || [];
    selectedCourses.forEach((courseName) => {
      const key = `${gId}::${courseName}`;
      const matched = gradeCourses.find((c) => c.name === courseName);
      const courseId = matched?.id ?? fallbackCourseIdMap[key];
      if (!courseId) return;

      const override = courseOverrides[key];
      const salary = override?.customized ? override.salary : grade.salary;
      const teacherSalary = override?.customized
        ? override.teacher_salary
        : grade.teacher_salary;

      payload.push({
        course_id: courseId,
        grade_id: gId,
        salary,
        teacher_salary: teacherSalary,
      });
    });
  });
  return payload;
}

export default function GradePricingCard({
  grade,
  index,
  selectedCourses = [],
  gradeCourses = [],
  loadingGradeCourses = false,
  courseOverrides = {},
  isExpanded = false,
  onToggleExpand,
  onGradeSalaryChange,
  onCourseOverrideChange,
  onResetCourseOverride,
  onRemoveGrade,
  t,
}) {
  const gradeId = grade.grade_id;

  // Only courses available in this grade (when gradeCourses are loaded)
  const availableCourses =
    gradeCourses.length > 0
      ? selectedCourses.filter((courseName) =>
          gradeCourses.some((c) => c.name === courseName),
        )
      : selectedCourses;

  const showCustomizeButton = availableCourses.length > 1;

  // Count how many available courses in this grade are manually customized
  const customizedCount = availableCourses.filter((courseName) => {
    const key = `${gradeId}::${courseName}`;
    return Boolean(courseOverrides[key]?.customized);
  }).length;

  return (
    <div className="bg-background border border-default-200 rounded-lg p-4 flex flex-col gap-3 shadow-xs">
      {/* Top row: Grade name + Default Grade Pricing + Toggle + Remove */}
      <div className="flex flex-col lg:grid lg:grid-cols-[180px_minmax(0,512px)_1fr] lg:items-center gap-3 lg:gap-4">
        <div className="flex items-center justify-between lg:justify-start gap-2">
          <span className="font-semibold text-sm text-default-800">
            {grade.gradeName}
          </span>
          <button
            type="button"
            onClick={() => onRemoveGrade(gradeId)}
            className="lg:hidden text-destructive hover:bg-destructive/10 p-1.5 rounded-full transition-colors cursor-pointer"
            title={t("onlineTeacher.pricing.removeGrade")}
          >
            <Icon icon="heroicons:trash" className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
          {/* Student Session Price (KWD) */}
          <div className="space-y-1">
            <Label className="text-xs text-default-600 flex items-center gap-1.5">
              <span>{t("onlineTeacher.pricing.sessionPriceKwd")}</span>
              <Badge variant="soft" color="primary" className="text-[10px] px-1.5 py-0">
                {t("onlineTeacher.pricing.currencyKwd")}
              </Badge>
            </Label>
            <Input
              type="number"
              min="0"
              step="0.01"
              placeholder={t("SuperTeachers.StoreSuperTeachers.placeholders.salary")}
              value={grade.salary}
              onChange={(e) => onGradeSalaryChange(index, "salary", e.target.value)}
            />
          </div>

          {/* Teacher Wage (EGP) */}
          <div className="space-y-1">
            <Label className="text-xs text-default-600 flex items-center gap-1.5">
              <span>{t("onlineTeacher.pricing.teacherWageEgp")}</span>
              <Badge variant="soft" color="success" className="text-[10px] px-1.5 py-0">
                {t("onlineTeacher.pricing.currencyEgp")}
              </Badge>
            </Label>
            <Input
              type="number"
              min="0"
              step="0.01"
              placeholder={t("SuperTeachers.StoreSuperTeachers.placeholders.teacher_salary")}
              value={grade.teacher_salary}
              onChange={(e) =>
                onGradeSalaryChange(index, "teacher_salary", e.target.value)
              }
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          {showCustomizeButton && (
            <button
              type="button"
              onClick={onToggleExpand}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 h-9 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap",
                isExpanded
                  ? "bg-primary/10 text-primary border-primary/30"
                  : "bg-default-50 text-default-700 border-default-200 hover:bg-default-100",
              )}
            >
              <Icon
                icon={isExpanded ? "lucide:chevron-up" : "lucide:sliders-horizontal"}
                className="w-3.5 h-3.5"
              />
              <span>{t("onlineTeacher.pricing.customizePerSubject")}</span>
              {customizedCount > 0 && (
                <Badge
                  variant="soft"
                  color="warning"
                  className="text-[10px] px-1.5 py-0 ms-0.5"
                >
                  {customizedCount}
                </Badge>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onRemoveGrade(gradeId)}
            className="hidden lg:inline-flex text-destructive hover:bg-destructive/10 p-2 rounded-full transition-colors focus:outline-none cursor-pointer"
            title={t("onlineTeacher.pricing.removeGrade")}
          >
            <Icon icon="heroicons:trash" className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Expanded Per-Subject Overrides */}
      {isExpanded && showCustomizeButton && (
        <div className="mt-2 pt-3 border-t border-default-200 flex flex-col gap-2.5">
          {availableCourses.length === 0 ? (
            <p className="text-xs text-muted-foreground py-1">
              {t("onlineTeacher.pricing.selectSubjectsFirst")}
            </p>
          ) : loadingGradeCourses ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
              <CircularProgress value="50" color="primary" loading size="xs" className="w-4 h-4" />
              <span>{t("onlineTeacher.pricing.loadingSubjects")}</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2">
              {availableCourses.map((courseName) => {
                const matchedCourse = gradeCourses.find(
                  (c) => c.name === courseName,
                );
                const key = `${gradeId}::${courseName}`;
                const override = courseOverrides[key];
                const isCustomized = Boolean(override?.customized);
                const effectiveSalary = isCustomized
                  ? override.salary ?? ""
                  : grade.salary ?? "";
                const effectiveTeacherSalary = isCustomized
                  ? override.teacher_salary ?? ""
                  : grade.teacher_salary ?? "";

                return (
                  <div
                    key={key}
                    className={cn(
                      "rounded-md border p-2.5 flex flex-col sm:grid sm:grid-cols-[160px_minmax(0,448px)_1fr] sm:items-center gap-2.5 sm:gap-3",
                      isCustomized
                        ? "border-primary/40 bg-primary/5"
                        : "border-default-200 bg-default-50/50",
                    )}
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-medium text-default-800">
                        {courseName}
                      </span>
                      {isCustomized && (
                        <Badge
                          variant="soft"
                          color="warning"
                          className="text-[10px] px-1.5 py-0"
                        >
                          {t("onlineTeacher.pricing.customized")}
                        </Badge>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                      <div className="flex items-center gap-1.5">
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          disabled={!matchedCourse && gradeCourses.length > 0}
                          placeholder={t("onlineTeacher.pricing.currencyKwd")}
                          value={effectiveSalary}
                          onChange={(e) =>
                            onCourseOverrideChange(
                              gradeId,
                              courseName,
                              "salary",
                              e.target.value,
                            )
                          }
                          className="h-8 text-xs"
                        />
                        <span className="text-[11px] text-muted-foreground shrink-0">
                          {t("onlineTeacher.pricing.currencyKwd")}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          disabled={!matchedCourse && gradeCourses.length > 0}
                          placeholder={t("onlineTeacher.pricing.currencyEgp")}
                          value={effectiveTeacherSalary}
                          onChange={(e) =>
                            onCourseOverrideChange(
                              gradeId,
                              courseName,
                              "teacher_salary",
                              e.target.value,
                            )
                          }
                          className="h-8 text-xs"
                        />
                        <span className="text-[11px] text-muted-foreground shrink-0">
                          {t("onlineTeacher.pricing.currencyEgp")}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end">
                      {isCustomized ? (
                        <button
                          type="button"
                          onClick={() => onResetCourseOverride(gradeId, courseName)}
                          className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-default-100 cursor-pointer"
                          title={t("onlineTeacher.pricing.resetToDefault")}
                        >
                          <Icon icon="lucide:rotate-ccw" className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <div className="w-7 hidden sm:block" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
