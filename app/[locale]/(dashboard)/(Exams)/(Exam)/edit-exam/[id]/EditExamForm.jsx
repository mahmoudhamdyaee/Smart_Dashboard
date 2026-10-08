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
import { useExamsHook } from "../../hooks/useExamsHook";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditExamForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
    watch,
  } = useForm();
  const t = useTranslations();
  const locale = t("locale");
  const { id } = useParams();

  const { EditData, loading, currentData, getCurrentData } = useExamsHook();

  // const [imagePreview, setImagePreview] = useState(null);
  const [shortFirstPreview, setShortFirstPreview] = useState(null);
  const [shortSecondPreview, setShortSecondPreview] = useState(null);

  const img = watch("image");

  // Handling Image Preview
  // useEffect(() => {
  //   if (img && img.length > 0) {
  //     const file = img[0];
  //     const reader = new FileReader();

  //     reader.onloadend = () => {
  //       setImagePreview(reader.result);
  //     };

  //     if (file) {
  //       reader.readAsDataURL(file);
  //     }
  //   }
  // }, [img]);

  // const [shortSecondPreview, setShortSecondPreview] = useState(null);
  // const [solvedExamsPreview, setSolvedExamsPreview] = useState(null);
  // const [unsolvedExamsPreview, setUnsolvedExamsPreview] = useState(null);
  // const [finalReviewPreview, setFinalReviewPreview] = useState(null);

  // Getting Current exam Data
  useEffect(() => {
    getCurrentData(id);
  }, []);

  // Setting Current Data to the inputs
  useEffect(() => {
    // reset({
    //   short_first: currentData?.short_first,
    //   short_second: currentData?.short_second,
    //   solved_exams: currentData?.solved_exams,
    //   unsolved_exams: currentData?.unsolved_exams,
    //   final_review: currentData?.final_review,
    // });
    reset({
      title_en: currentData?.title_en,
      title_ar: currentData?.title_ar,
    });
    setShortFirstPreview(currentData?.short_first);
    // setImagePreview(currentData?.image);
    setShortSecondPreview(currentData?.short_second);
    // setSolvedExamsPreview(currentData?.solved_exams);
    // setUnsolvedExamsPreview(currentData?.unsolved_exams);
    // setFinalReviewPreview(currentData?.final_review);
  }, [currentData]);

  const onSubmit = (values) => {
    EditData(id, values, locale);
    // console.log(values);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 gap-6">
        {/* Titles */}
        {/* <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="title_en"
            className={`${
              errors["title_en"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Exams.StoreExams.titleEn")}{" "}
            {errors["title_en"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Exams.StoreExams.placeholders.titleEn")}
            id="title_en"
            {...register("title_en", { required: true, minLength: 3 })}
          />
          {errors["title_en"]?.type === "minLength" && (
            <Label htmlFor="title_en" className="text-red-600 mt-2">
              {t("Exams.StoreExams.formErrors.titleMinL")}
            </Label>
          )}
        </div>
        <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="title_ar"
            className={`${
              errors["title_ar"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Exams.StoreExams.titleAr")}{" "}
            {errors["title_ar"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Exams.StoreExams.placeholders.titleAr")}
            id="title_ar"
            {...register("title_ar", { required: true, minLength: 3 })}
          />
          {errors["title_ar"]?.type === "minLength" && (
            <Label htmlFor="title_ar" className="text-red-600 mt-2">
              {t("Exams.StoreExams.formErrors.titleMinL")}
            </Label>
          )}
        </div> */}
        {/* Short first */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="short_first">
            {t("Exams.EditExams.short_first")}
          </Label>
          {shortFirstPreview && (
            <a
              href={shortFirstPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("Exams.EditExams.viewFile")}
            </a>
          )}
          <Input type="file" id="short_first" {...register("short_first")} />
        </div>

        {/* Short Second */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="short_second">
            {t("Exams.EditExams.short_second")}
          </Label>
          {shortSecondPreview && (
            <a
              href={shortSecondPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("Exams.EditExams.viewFile")}
            </a>
          )}
          <Input type="file" id="short_second" {...register("short_second")} />
        </div>

        {/* Solved Exams */}
        {/* <div className="flex flex-col gap-2">
          <Label htmlFor="solved_exams">
            {t("Exams.EditExams.solved_exams")}
          </Label>
          {solvedExamsPreview && (
            <a
              href={solvedExamsPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("Exams.EditExams.viewFile")}
            </a>
          )}
          <Input type="file" id="solved_exams" {...register("solved_exams")} />
        </div> */}

        {/* Unsolved Exams */}
        {/* <div className="flex flex-col gap-2">
          <Label htmlFor="unsolved_exams">
            {t("Exams.EditExams.unsolved_exams")}
          </Label>
          {unsolvedExamsPreview && (
            <a
              href={unsolvedExamsPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("Exams.EditExams.viewFile")}
            </a>
          )}
          <Input
            type="file"
            id="unsolved_exams"
            {...register("unsolved_exams")}
          />
        </div> */}

        {/* Final Review */}
        {/* <div className="flex flex-col gap-2">
          <Label htmlFor="final_review">
            {t("Exams.EditExams.final_review")}
          </Label>
          {finalReviewPreview && (
            <a
              href={finalReviewPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("Exams.EditExams.viewFile")}
            </a>
          )}
          <Input type="file" id="final_review" {...register("final_review")} />
        </div> */}

        {/* Main Image */}
        {/* <div className="col-span-2  flex flex-col gap-2">
          <Label>{t("Exams.StoreExams.image")} </Label>
          <Input type="file" variant="flat" {...register("image")} />
        </div>
        {imagePreview && (
          <div className="col-span-2  flex flex-col gap-2">
            <img
              src={imagePreview}
              width={100}
              height={100}
              className="rounded-md"
              alt="current_image"
            />
          </div>
        )} */}

        {/* Submit */}
        <Can permission={permissions.exams.update}>
          <div>
            <Button type="submit" className="min-w-[115px]">
              {loading ? (
                <CircularProgress
                  value="50"
                  color="dark"
                  loading
                  size="xs"
                  className="w-8 h-8"
                />
              ) : (
                t("Exams.EditExams.update")
              )}
            </Button>
          </div>
        </Can>
      </div>
      <ToastContainer />
    </form>
  );
}
