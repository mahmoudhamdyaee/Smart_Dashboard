"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useRolesHook } from "../hooks/useRolesHook";
import PermissionsSectionPicker from "../components/PermissionsSectionPicker";
import Can from "@/components/auth/Can";
import { permissions as permCatalog } from "@/src/permissions/permissions";
import { useEffect } from "react";

export default function StoreRoleForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
  } = useForm({
    defaultValues: {
      permissions: [],
    },
  });
  const t = useTranslations();
  const { storeData, loading, getPermissions } = useRolesHook();

  const onSubmit = (values) => {
    storeData(values);
  };
  useEffect(() => {
    getPermissions();
  }, []);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-card p-5 rounded-2xl border border-border shadow-xs">
          <div className="flex flex-col gap-2">
            <Label
              htmlFor="translate_display_name_ar"
              className={`${
                errors["translate_display_name_ar"]?.type === "required" &&
                "text-red-600"
              }`}
            >
              {t("Roles.StoreRoles.d_name_ar")}{" "}
              {errors["translate_display_name_ar"]?.type === "required" && "*"}
            </Label>
            <Input
              type="text"
              placeholder={t("Roles.StoreRoles.d_name_ar")}
              id="translate_display_name_ar"
              {...register("translate_display_name_ar", { required: true })}
            />
          </div>
          {/* <div className="flex flex-col gap-2">
            <Label
              htmlFor="translate_display_name_en"
              className={`${
                errors["translate_display_name_en"]?.type === "required" &&
                "text-red-600"
              }`}
            >
              {t("Roles.StoreRoles.d_name")}{" "}
              {errors["translate_display_name_en"]?.type === "required" && "*"}
            </Label>
            <Input
              type="text"
              placeholder={t("Roles.StoreRoles.d_name")}
              id="translate_display_name_en"
              {...register("translate_display_name_en", { required: true })}
            />
          </div> */}
      </div>

      {/* Permissions Accordion Section Picker */}
      <div className="flex flex-col gap-3">
        <div>
          <h2 className="text-base font-bold text-foreground">
            {t("Roles.StoreRoles.permissions")}
          </h2>
          <p className="text-xs text-muted-foreground">
            {t("Roles.StoreRoles.permissions_hint")}
          </p>
        </div>

        <Controller
          control={control}
          name="permissions"
          rules={{
            validate: (val) =>
              (val && val.length > 0) ||
              t("Roles.StoreRoles.formErrors.permissions_required"),
          }}
          render={({ field: { onChange, value } }) => (
            <PermissionsSectionPicker
              selectedPermissions={value || []}
              onChange={onChange}
              disabled={loading}
            />
          )}
        />
        {errors["permissions"] && (
          <span className="text-xs font-semibold text-red-600">
            {errors["permissions"].message}
          </span>
        )}
      </div>

      {/* Submit Button */}
      <Can permission={permCatalog.roles.create}>
        <div className="pt-2">
          <Button
            type="submit"
            disabled={loading}
            className="min-w-[150px] h-10 gap-2"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <CircularProgress
                  value="50"
                  color="dark"
                  loading
                  size="xs"
                  className="w-5 h-5"
                />
                <span>{t("Roles.StoreRoles.saving")}</span>
              </div>
            ) : (
              t("Roles.StoreRoles.title")
            )}
          </Button>
        </div>
      </Can>
    </form>
  );
}
