"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useBranchesHook } from "../../hooks/useBranchesHook";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Eye, EyeOff } from "lucide-react"; // Import icons
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditBranchesForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm();
  const t = useTranslations();
  const { id } = useParams();
  const locale = t("locale");
  const { EditData, loading, currentData, getCurrentData } = useBranchesHook();
  const [showPassword, setShowPassword] = useState(false); // State to track password visibility

  // Function to toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Getting Current student Data
  useEffect(() => {
    getCurrentData(id);
  }, []);

  // Setting Current Data to the inputs
  useEffect(() => {
    reset({
      title_en: currentData?.title_en,
      title_ar: currentData?.title_ar,
      description_en: currentData?.description_en,
      description_ar: currentData?.description_ar,
      location_en: currentData?.location_en,
      location_ar: currentData?.location_ar,
      link: currentData?.link,

      phone: currentData?.phone,
      password: currentData?.password,
    });
  }, [currentData]);

  const onSubmit = (values) => {
    EditData(id, values, locale);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-2 gap-6">
        {/* title_en */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="title_en"
            className={errors.title_en ? "text-red-600" : ""}
          >
            {t("Branches.EditBranches.title_en")} {errors.title_en && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Branches.EditBranches.placeholders.title_en")}
            id="title_en"
            {...register("title_en", { required: true, minLength: 3 })}
          />
          {errors.title_en && (
            <Label htmlFor="title_en" className="text-red-600 mt-2">
              {t("Branches.EditBranches.formErrors.titleMinL")}
            </Label>
          )}
        </div>

        {/* title_ar */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="title_ar"
            className={errors.title_ar ? "text-red-600" : ""}
          >
            {t("Branches.EditBranches.title_ar")} {errors.title_ar && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Branches.EditBranches.placeholders.title_ar")}
            id="title_ar"
            {...register("title_ar", { required: true, minLength: 3 })}
          />
          {errors.title_ar && (
            <Label htmlFor="title_ar" className="text-red-600 mt-2">
              {t("Branches.EditBranches.formErrors.titleMinL")}
            </Label>
          )}
        </div>

        {/* description_en */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="description_en"
            className={errors.description_en ? "text-red-600" : ""}
          >
            {t("Branches.EditBranches.description_en")}{" "}
            {errors.description_en && "*"}
          </Label>
          <Textarea
            placeholder={t("Branches.EditBranches.placeholders.description_en")}
            id="description_en"
            rows="3"
            {...register("description_en", { required: true, minLength: 3 })}
          />
        </div>

        {/* description_ar */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="description_ar"
            className={errors.description_ar ? "text-red-600" : ""}
          >
            {t("Branches.EditBranches.description_ar")}{" "}
            {errors.description_ar && "*"}
          </Label>
          <Textarea
            placeholder={t("Branches.EditBranches.placeholders.description_ar")}
            id="description_ar"
            rows="3"
            {...register("description_ar", { required: true, minLength: 3 })}
          />
        </div>

        {/* Location EN */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="location_en"
            className={errors.location_en ? "text-red-600" : ""}
          >
            {t("Branches.EditBranches.location_en")} {errors.location_en && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Branches.EditBranches.placeholders.location_en")}
            id="location_en"
            {...register("location_en", { required: true })}
          />
        </div>

        {/* Location AR */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="location_ar"
            className={errors.location_ar ? "text-red-600" : ""}
          >
            {t("Branches.EditBranches.location_ar")} {errors.location_ar && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Branches.EditBranches.placeholders.location_ar")}
            id="location_ar"
            {...register("location_ar", { required: true })}
          />
        </div>

        {/* Google Maps Link */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="link" className={errors.link ? "text-red-600" : ""}>
            {t("Branches.EditBranches.link")} {errors.link && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Branches.EditBranches.placeholders.link")}
            id="link"
            {...register("link", { required: true })}
          />
        </div>

        {/* phone */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="phone" className={errors.phone ? "text-red-600" : ""}>
            {t("Branches.EditBranches.phone")} {errors.phone && "*"}
          </Label>
          <Input
            type="tel"
            inputMode="numeric"
            placeholder={t("Branches.EditBranches.placeholders.phone")}
            dir={locale === "ar" ? "rtl" : "ltr"}
            id="phone"
            {...register("phone", { required: true })}
          />
        </div>

        {/* password */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="password"
            className={errors.password ? "text-red-600" : ""}
          >
            {t("Branches.EditBranches.password")} {errors.password && "*"}
          </Label>

          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder={t("Branches.EditBranches.placeholders.password")}
              id="password"
              {...register("password", { required: true })}
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className={`absolute inset-y-0 ${
                locale === "ar" ? "left-0 pl-3" : "right-0 pr-3"
              } flex items-center text-gray-500 hover:text-gray-700`}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
          {errors.password && (
            <Label htmlFor="password" className="text-red-600 mt-2">
              {t("Branches.EditBranches.formErrors.passwordRequired")}
            </Label>
          )}
        </div>

        {/* Submit */}
        <div className="col-span-2">
          <Can permission={permissions.branches.update}>
            <Button type="submit" className="min-w-[115px]">
              {loading ? (
                <div>
                  <CircularProgress
                    value="50"
                    color="dark"
                    loading
                    size="xs"
                    className="w-8 h-8"
                  />
                </div>
              ) : (
                t("Branches.EditBranches.title")
              )}
            </Button>
          </Can>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
