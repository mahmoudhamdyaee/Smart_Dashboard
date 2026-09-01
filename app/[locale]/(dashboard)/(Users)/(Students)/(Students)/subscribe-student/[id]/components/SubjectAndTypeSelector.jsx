"use client";
import React from "react";
import Select from "react-select";
import { Label } from "@/components/ui/label";
import { useTranslations } from "next-intl";
import { Icon } from "@iconify/react";
import { CircularProgress } from "@/components/ui/progress";

export default function SubjectAndTypeSelector({
  lessonType,
  onTypeChange,
  subjects,
  loadingSubjects,
  selectedSubject,
  onSubjectChange,
}) {
  const t = useTranslations();

  const typeOptions = [
    {
      value: "single",
      label: t("Students.subscribe.singleLesson"),
      icon: "lucide:user",
    },
    {
      value: "multiple",
      label: t("Students.subscribe.multipleLesson"),
      icon: "lucide:users",
    },
  ];

  return (
    <div className="flex flex-col gap-5 bg-white dark:bg-card border border-border p-4 sm:p-5 rounded-xl shadow-sm">
      {/* 1. Lesson Type Selection (Single vs Multiple) */}
      <div className="flex flex-col gap-2">
        <Label className="text-sm font-semibold text-default-800 flex items-center gap-2">
          <Icon icon="lucide:layers" className="w-4 h-4 text-primary" />
          {t("Students.subscribe.selectLessonType")}
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {typeOptions.map((opt) => {
            const isSelected = lessonType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onTypeChange(opt.value)}
                className={`flex items-center gap-3 p-3.5 rounded-xl border text-start transition-all ${
                  isSelected
                    ? "border-primary bg-primary/10 dark:bg-primary/20 ring-2 ring-primary/30 shadow-sm"
                    : "border-border bg-default-50 dark:bg-default-900/40 hover:bg-default-100 dark:hover:bg-default-800 text-default-700"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                    isSelected
                      ? "bg-primary text-white"
                      : "bg-default-200 dark:bg-default-800 text-default-600"
                  }`}
                >
                  <Icon icon={opt.icon} className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-sm font-bold ${
                        isSelected ? "text-primary" : "text-default-900"
                      }`}
                    >
                      {opt.label}
                    </span>
                    {isSelected && (
                      <Icon
                        icon="lucide:check-circle-2"
                        className="w-4 h-4 text-primary"
                      />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Subject Selection */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label
            htmlFor="subject_select"
            className="text-sm font-semibold text-default-800 flex items-center gap-2"
          >
            <Icon icon="lucide:book-open" className="w-4 h-4 text-primary" />
            {t("Students.subscribe.selectSubject")}
          </Label>
          {loadingSubjects && (
            <div className="flex items-center gap-1.5 text-xs text-default-500">
              <CircularProgress
                value="50"
                color="dark"
                loading
                size="xs"
                className="w-3.5 h-3.5"
              />
              <span>{t("Students.subscribe.loadingSubjects")}</span>
            </div>
          )}
        </div>
        <Select
          inputId="subject_select"
          isClearable
          isSearchable
          options={subjects}
          value={selectedSubject}
          onChange={(val) => onSubjectChange(val)}
          placeholder={t("Students.subscribe.placeholderSubject")}
          noOptionsMessage={() =>
            loadingSubjects
              ? t("Students.subscribe.loadingSubjects")
              : t("Students.subscribe.noSubjectsFound")
          }
          isDisabled={loadingSubjects}
          className="react-select text-sm"
          classNamePrefix="select"
        />
      </div>
    </div>
  );
}
