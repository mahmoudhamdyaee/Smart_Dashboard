"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useRolesHook } from "../../hooks/useRolesHook";
import PermissionsSectionPicker from "../../components/PermissionsSectionPicker";
import Can from "@/components/auth/Can";
import { permissions as permCatalog } from "@/src/permissions/permissions";

export default function EditRoleForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
    control,
  } = useForm({
    defaultValues: {
      permissions: [],
    },
  });
  const t = useTranslations();
  const { id } = useParams();

  const { EditData, loading, currentData, getCurrentData } = useRolesHook();

  useEffect(() => {
    if (id) {
      getCurrentData(id);
    }
  }, [id]);

  // Setting Current Data to the form
  useEffect(() => {
    if (currentData) {
      const roleData = currentData.data || currentData;
      const activePermNames = (roleData.permissions || []).map((p) =>
        typeof p === "string" ? p : p.name || p.id,
      );

      reset({
        name: roleData.name || "",
        translate_display_name_en:
          roleData.translate_display_name_en || roleData.display_name_en || "",
        translate_display_name_ar:
          roleData.translate_display_name_ar || roleData.display_name_ar || "",
        permissions: activePermNames,
      });
    }
  }, [currentData, reset]);

  const roleData = currentData?.data || currentData;
  const isSystemSuperRole = roleData?.name === "super_admin";
  const canEditThisRole = !isSystemSuperRole;

  const onSubmit = (values) => {
    if (!canEditThisRole) return;
    EditData(id, values);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Super Admin Notice if applicable */}
      {isSystemSuperRole && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs sm:text-sm">
          <strong>{t("Roles.EditRoles.super_notice_title")}</strong>{" "}
          {t("Roles.EditRoles.super_notice_desc")}
        </div>
      )}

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
              disabled={loading || !canEditThisRole}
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
      <Can permission={permCatalog.roles.update}>
        <div className="pt-2">
          <Button
            type="submit"
            disabled={loading || !canEditThisRole}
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
                <span>{t("Roles.EditRoles.saving")}</span>
              </div>
            ) : (
              t("Roles.EditRoles.title")
            )}
          </Button>
        </div>
      </Can>
    </form>
  );
}
