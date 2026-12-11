"use client";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Select from "react-select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { CircularProgress } from "@/components/ui/progress";

export default function CourseReviewModal({
  open,
  onClose,
  onSubmit,
  initialData = null,
  teachersOptions = [],
  submitting = false,
  dir,
}) {
  const t = useTranslations();
  const isEdit = Boolean(initialData);

  const [title, setTitle] = useState("");
  const [teacherId, setTeacherId] = useState(null);
  const [isFree, setIsFree] = useState(false);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setTitle(initialData?.title || "");
      setTeacherId(initialData?.teacher_id ?? null);
      setIsFree(Boolean(initialData?.is_free));
      setFile(null);
      setErrors({});
    }
  }, [open, initialData]);

  const validate = () => {
    const nextErrors = {};
    if (!title.trim()) {
      nextErrors.title = t("Courses.reviews.form.titleRequired");
    }
    if (!isEdit && !file) {
      nextErrors.file = t("Courses.reviews.form.fileRequired");
    }
    if (file) {
      const name = file.name.toLowerCase();
      if (!name.endsWith(".html") && !name.endsWith(".htm")) {
        nextErrors.file = t("Courses.reviews.form.fileInvalid");
      } else if (file.size > 50 * 1024 * 1024) {
        nextErrors.file = t("Courses.reviews.form.fileTooLarge");
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit({
      title: title.trim(),
      teacher_id: teacherId,
      is_free: isFree,
      file,
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      
    >
      <DialogContent size="lg" dir={dir} >
        <DialogHeader>
          <DialogTitle>
            {isEdit
              ? t("Courses.reviews.editReview")
              : t("Courses.reviews.addReview")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-5 mt-2">
          {/* Title */}
          <div className="flex flex-col gap-2">
            <Label
              htmlFor="review_title"
              className={errors.title ? "text-red-600" : ""}
            >
              {t("Courses.reviews.form.title")} *
            </Label>
            <Input
              id="review_title"
              type="text"
              maxLength={255}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("Courses.reviews.form.titlePlaceholder")}
            />
            {errors.title && (
              <span className="text-xs text-red-600">{errors.title}</span>
            )}
          </div>

          {/* Teacher (Optional) */}
          <div className="flex flex-col gap-2">
            <Label>{t("Courses.reviews.form.teacher")}</Label>
            <Select
              isClearable
              options={teachersOptions}
              className="react-select"
              classNamePrefix="select"
              placeholder={t("Courses.reviews.form.teacherPlaceholder")}
              value={
                teachersOptions.find((opt) => opt.value === teacherId) || null
              }
              onChange={(option) => setTeacherId(option ? option.value : null)}
            />
          </div>

          {/* Is Free Switch */}
          <div className="flex items-center gap-3 pt-1">
            <Switch
              id="review_is_free"
              checked={isFree}
              onCheckedChange={setIsFree}
            />
            <Label htmlFor="review_is_free" className="cursor-pointer">
              {t("Courses.reviews.form.isFree")}
            </Label>
          </div>

          {/* HTML File */}
          <div className="flex flex-col gap-2">
            <Label
              htmlFor="review_file"
              className={errors.file ? "text-red-600" : ""}
            >
              {t("Courses.reviews.form.file")} {!isEdit && "*"}
            </Label>
            <Input
              id="review_file"
              type="file"
              accept=".html,.htm"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            {isEdit && (
              <span className="text-xs text-muted-foreground">
                {t("Courses.reviews.form.fileOptionalHint")}
              </span>
            )}
            {errors.file && (
              <span className="text-xs text-red-600">{errors.file}</span>
            )}
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
            >
              {t("Courses.reviews.form.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="min-w-[100px]"
            >
              {submitting ? (
                <CircularProgress
                  value="50"
                  color="dark"
                  loading
                  size="xs"
                  className="w-5 h-5"
                />
              ) : (
                t("Courses.reviews.form.save")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
