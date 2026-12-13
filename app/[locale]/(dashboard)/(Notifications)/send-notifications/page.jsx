"use client";
import { useState, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { useTranslations } from "next-intl";
import Select from "react-select";
import CommonLabel from "@/components/CommonLabel";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CircularProgress } from "@/components/ui/progress";
import { ToastContainer } from "react-toastify";
import BackendSearchSelect from "@/components/ui/backend-search-select";
import { useNotificationHook } from "../hooks/useNotificationHook";
import { useDebounce } from "@/hooks/useDebounce";
import { Card } from "@/components/ui/card";
import NotificationTable from "./NotificationTable";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function SendNotificationsPage() {
  const t = useTranslations();
  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
    control,
    setValue,
    reset,
  } = useForm({
    defaultValues: {
      send_to: "all_students",
    },
  });
  const notificationHook = useNotificationHook();

  const {
    sendNotification,
    isPending,
    grades,
    loadingGrades,
    teachers,
    loadingTeachers,
    students,
    loadingStudents,
    getGrades,
    getTeachers,
    getStudents,
  } = notificationHook;

  const sendTo = watch("send_to");
  const [userSearch, setUserSearch] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const debouncedSearch = useDebounce(userSearch, 500);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const clearImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      clearImage();
      return;
    }
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  useEffect(() => {
    getGrades();
  }, []);

  useEffect(() => {
    if (sendTo === "specific_user") {
      getStudents(debouncedSearch, 1);
    } else if (sendTo === "specific_teacher") {
      getTeachers(debouncedSearch, 1);
    }
  }, [debouncedSearch, sendTo]);

  const sendToOptions = [
    {
      value: "all_users",
      label: t("Notifications.send_to.options.all_students"),
    },
    {
      value: "all_teachers",
      label: t("Notifications.send_to.options.all_teachers"),
    },
    {
      value: "specific_user",
      label: t("Notifications.send_to.options.specific_student"),
    },
    {
      value: "specific_teacher",
      label: t("Notifications.send_to.options.specific_teacher"),
    },
    {
      value: "specific_grade",
      label: t("Notifications.send_to.options.specific_grade"),
    },
    {
      value: "specific_stage",
      label: t("Notifications.send_to.options.specific_stage"),
    },
  ];

  const StageOptions = [
    { value: 1, label: t("Packages.options.primarySchool") },
    { value: 2, label: t("Packages.options.preparatorySchool") },
    { value: 3, label: t("Packages.options.highSchool") },
  ];

  const onSubmit = async (values) => {
    const response = await sendNotification({ ...values, image: imageFile });
    if (response?.success) {
      reset({
        title: "",
        body: "",
        link: "",
        send_to: values.send_to,
        user_id: null,
        grade_id: null,
        stage_id: null,
      });
      clearImage();
    }
  };

  return (
    <div className="card p-6">
      <div className="card-header mb-6">
        <h3 className="card-title text-xl font-bold">
          {t("Notifications.SendNotification")}
        </h3>
      </div>
      <Card className="p-4">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-4 gap-6 max-w-[1200px]">
            {/* Notification Title */}
            <div className="col-span-4 md:col-span-2">
              <CommonLabel
                label={t("Notifications.table.title")}
                htmlFor="title"
                error={
                  errors.title
                    ? t("Notifications.form.formErrors.nameMinL")
                    : ""
                }
              >
                <Input
                  id="title"
                  placeholder={t("Notifications.form.placeholders.title_ar")}
                  {...register("title", { required: true, minLength: 3 })}
                />
              </CommonLabel>
            </div>

            {/* Notification Body */}
            <div className="col-span-4">
              <CommonLabel
                label={t("Notifications.table.message")}
                htmlFor="body"
                error={
                  errors.body ? t("Notifications.form.formErrors.descMinL") : ""
                }
              >
                <Textarea
                  id="body"
                  rows={5}
                  placeholder={t("Notifications.form.placeholders.message_ar")}
                  {...register("body", { required: true, minLength: 3 })}
                />
              </CommonLabel>
            </div>

            {/* Optional Link */}
            <div className="col-span-4 md:col-span-2">
              <CommonLabel
                label={t("Notifications.form.link")}
                htmlFor="link"
                error={
                  errors.link
                    ? t("Notifications.form.formErrors.invalidLink")
                    : ""
                }
              >
                <Input
                  id="link"
                  type="url"
                  placeholder={t("Notifications.form.placeholders.link")}
                  {...register("link", {
                    validate: (val) => {
                      const trimmed = val?.trim();
                      if (!trimmed) return true;
                      try {
                        const parsed = new URL(trimmed);
                        return (
                          parsed.protocol === "http:" ||
                          parsed.protocol === "https:"
                        );
                      } catch {
                        return false;
                      }
                    },
                  })}
                />
              </CommonLabel>
            </div>

            {/* Optional Image */}
            <div className="col-span-4 md:col-span-2">
              <CommonLabel label={t("Notifications.form.image")} htmlFor="image">
                <Input
                  ref={fileInputRef}
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </CommonLabel>
              {imagePreview && (
                <div className="mt-3 flex items-center gap-3">
                  <img
                    src={imagePreview}
                    alt="Notification preview"
                    className="h-20 w-20 rounded-md border object-cover"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={clearImage}
                  >
                    {t("Notifications.form.clearImage")}
                  </Button>
                </div>
              )}
            </div>

            {/* Send To Selection */}
            <div className="col-span-4 md:col-span-2">
              <CommonLabel
                label={t("Notifications.send_to.label")}
                htmlFor="send_to"
              >
                <Controller
                  name="send_to"
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { onChange, value } }) => (
                    <Select
                      className="react-select"
                      classNamePrefix="select"
                      options={sendToOptions}
                      placeholder={t("Notifications.send_to.placeholder")}
                      value={sendToOptions.find((opt) => opt.value === value)}
                      onChange={(opt) => {
                        onChange(opt.value);
                        setValue("user_id", null);
                        setValue("grade_id", null);
                        setValue("stage_id", null);
                      }}
                    />
                  )}
                />
              </CommonLabel>
            </div>

            {/* Conditional Field: User Search */}
            {sendTo === "specific_user" && (
              <div className="col-span-4 md:col-span-2">
                <CommonLabel
                  label={t("Notifications.user")}
                  htmlFor="user_id"
                  error={
                    errors.user_id
                      ? t("Packages.StoreOnlinePackages.placeholders.select")
                      : ""
                  }
                >
                  <Controller
                    name="user_id"
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { onChange, value } }) => (
                      <BackendSearchSelect
                        key="specific_user"
                        placeholder={t("Notifications.user")}
                        searchPlaceholder={t("Notifications.searchStudent")}
                        options={students}
                        loading={loadingStudents}
                        onSearchChange={(val) => setUserSearch(val)}
                        onValueChange={onChange}
                        value={value}
                        labelClass="border-[#e2e8f0] bg-white text-[#1e293b] hover:bg-white hover:text-[#1e293b] hover:border-[#e2e8f0]"
                      />
                    )}
                  />
                </CommonLabel>
              </div>
            )}

            {/* Conditional Field: Teacher Search */}
            {sendTo === "specific_teacher" && (
              <div className="col-span-4 md:col-span-2">
                <CommonLabel
                  label={t("Notifications.teacher")}
                  htmlFor="teacher_id"
                  error={
                    errors.teacher_id
                      ? t("Packages.StoreOnlinePackages.placeholders.select")
                      : ""
                  }
                >
                  <Controller
                    name="teacher_id"
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { onChange, value } }) => (
                      <BackendSearchSelect
                        key="specific_teacher"
                        placeholder={t("Notifications.teacher")}
                        searchPlaceholder={t("Notifications.searchTeacher")}
                        options={teachers}
                        loading={loadingTeachers}
                        onSearchChange={(val) => setUserSearch(val)}
                        onValueChange={onChange}
                        value={value}
                        labelClass="border-[#e2e8f0] bg-white text-[#1e293b] hover:bg-white hover:text-[#1e293b] hover:border-[#e2e8f0]"
                      />
                    )}
                  />
                </CommonLabel>
              </div>
            )}

            {/* Conditional Field: Grade Select */}
            {sendTo === "specific_grade" && (
              <div className="col-span-4 md:col-span-2">
                <CommonLabel
                  label={t("Notifications.grade")}
                  htmlFor="grade_id"
                  error={
                    errors.grade_id
                      ? t(
                          "Packages.StoreOnlinePackages.formErrors.gradeRequired",
                        )
                      : ""
                  }
                >
                  <Controller
                    name="grade_id"
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { onChange, value } }) => (
                      <Select
                        className="react-select"
                        classNamePrefix="select"
                        placeholder={t("select")}
                        disabled={loadingGrades}
                        options={grades}
                        value={grades.find((opt) => opt.value === value)}
                        onChange={(opt) => onChange(opt.value)}
                      />
                    )}
                  />
                </CommonLabel>
              </div>
            )}

            {/* Conditional Field: Stage Select */}
            {sendTo === "specific_stage" && (
              <div className="col-span-4 md:col-span-2">
                <CommonLabel
                  label={t("Notifications.stage")}
                  htmlFor="stage_id"
                  error={
                    errors.stage_id
                      ? t(
                          "Packages.StoreOnlinePackages.formErrors.stageRequired",
                        )
                      : ""
                  }
                >
                  <Controller
                    name="stage_id"
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { onChange, value } }) => (
                      <Select
                        className="react-select"
                        classNamePrefix="select"
                        options={StageOptions}
                        value={StageOptions.find((opt) => opt.value === value)}
                        onChange={(opt) => onChange(opt.value)}
                      />
                    )}
                  />
                </CommonLabel>
              </div>
            )}

            {/* Submit Button */}
            <div className="col-span-4">
              <Can permission={permissions.notifications.send}>
                <Button
                  type="submit"
                  className="min-w-[150px] mt-4"
                  disabled={isPending}
                >
                  {isPending ? (
                    <CircularProgress
                      value="50"
                      color="dark"
                      loading
                      size="xs"
                      className="w-8 h-8"
                    />
                  ) : (
                    t("Notifications.form.submit")
                  )}
                </Button>
              </Can>
            </div>
          </div>
        </form>
      </Card>
      <ToastContainer />
      <NotificationTable
        notifications={notificationHook.notifications}
        loadingNotifications={notificationHook.loadingNotifications}
        deletingNotificationId={notificationHook.deletingNotificationId}
        getNotifications={notificationHook.getNotifications}
        deleteNotification={notificationHook.deleteNotification}
      />{" "}
    </div>
  );
}
