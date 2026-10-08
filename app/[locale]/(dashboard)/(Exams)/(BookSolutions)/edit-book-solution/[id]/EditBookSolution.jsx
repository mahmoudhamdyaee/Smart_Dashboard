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
import { useBookSolutionHook } from "../../hooks/useBookSolutionHook";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditBookSolution() {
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

  const { EditData, loading, currentData, getCurrentData } =
    useBookSolutionHook();

  const [imagePreview, setImagePreview] = useState(null);
  const [solution, setSolution] = useState(null);

  const img = watch("image");

  // Handling Image Preview
  useEffect(() => {
    if (img && img.length > 0) {
      const file = img[0];
      const reader = new FileReader();

      reader.onloadend = () => {
        setImagePreview(reader.result);
      };

      if (file) {
        reader.readAsDataURL(file);
      }
    }
  }, [img]);

  // const [shortSecondPreview, setShortSecondPreview] = useState(null);
  // const [solvedExamsPreview, setSolvedExamsPreview] = useState(null);
  // const [unsolvedExamsPreview, setUnsolvedExamsPreview] = useState(null);
  // const [finalReviewPreview, setFinalReviewPreview] = useState(null);

  // Getting Current solution Data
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
    // reset({
    //   title_en: currentData?.title_en,
    //   title_ar: currentData?.title_ar,
    // });
    setSolution(currentData?.solution);
    setImagePreview(currentData?.image);
    // setShortSecondPreview(currentData?.short_second);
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
        {/* Solutions */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="solution">
            {t("BookSolutions.EditBookSolutions.solution")}
          </Label>
          {solution && (
            <a
              href={solution || ""}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("BookSolutions.EditBookSolutions.viewFile")}
            </a>
          )}
          <Input type="file" id="solution" {...register("solution")} />
        </div>

        {/* Short Second */}
        {/* <div className="flex flex-col gap-2">
          <Label htmlFor="short_second">
            {t("BookSolutions.EditBookSolutions.short_second")}
          </Label>
          {shortSecondPreview && (
            <a
              href={shortSecondPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("BookSolutions.EditBookSolutions.viewFile")}
            </a>
          )}
          <Input type="file" id="short_second" {...register("short_second")} />
        </div> */}

        {/* Solved Exams */}
        {/* <div className="flex flex-col gap-2">
          <Label htmlFor="solved_exams">
            {t("BookSolutions.EditBookSolutions.solved_exams")}
          </Label>
          {solvedExamsPreview && (
            <a
              href={solvedExamsPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("BookSolutions.EditBookSolutions.viewFile")}
            </a>
          )}
          <Input type="file" id="solved_exams" {...register("solved_exams")} />
        </div> */}

        {/* Unsolved Exams */}
        {/* <div className="flex flex-col gap-2">
          <Label htmlFor="unsolved_exams">
            {t("BookSolutions.EditBookSolutions.unsolved_exams")}
          </Label>
          {unsolvedExamsPreview && (
            <a
              href={unsolvedExamsPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("BookSolutions.EditBookSolutions.viewFile")}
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
            {t("BookSolutions.EditBookSolutions.final_review")}
          </Label>
          {finalReviewPreview && (
            <a
              href={finalReviewPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("BookSolutions.EditBookSolutions.viewFile")}
            </a>
          )}
          <Input type="file" id="final_review" {...register("final_review")} />
        </div> */}

        {/* Submit */}
        <div>
          <Can permission={permissions.bookSolutions.update}>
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
                t("BookSolutions.EditBookSolutions.update")
              )}
            </Button>
          </Can>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
