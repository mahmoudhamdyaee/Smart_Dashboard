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
import { usePreviousExamsHook } from "../../hooks/usePreviousExamsHook";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditPreviousExamsForm() {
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
    usePreviousExamsHook();

  const [imagePreview, setImagePreview] = useState(null);
  const [previousSolved, setPreviousSolved] = useState(null);
  const [previousUnsolved, setPreviousUnsolved] = useState(null);

  const img = watch("image");

  // const [shortSecondPreview, setShortSecondPreview] = useState(null);
  // const [solvedExamsPreview, setSolvedExamsPreview] = useState(null);
  // const [unsolvedExamsPreview, setUnsolvedExamsPreview] = useState(null);
  // const [finalReviewPreview, setFinalReviewPreview] = useState(null);

  // Getting Current previous Data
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
    // reset({});
    setPreviousSolved(currentData?.previous_solved);
    setPreviousUnsolved(currentData?.previous_unsolved);
  }, [currentData]);

  const onSubmit = (values) => {
    EditData(id, values, locale);
    // console.log(values);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 gap-6">
        {/* previous solved */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="previous_solved">
            {t("PreviousExams.table.previous_solved")}
          </Label>
          {previousSolved && (
            <a
              href={previousSolved || ""}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("PreviousExams.EditExams.viewFile")}
            </a>
          )}
          <Input
            type="file"
            id="previous_solved"
            {...register("previous_solved")}
          />
        </div>

        {/* previous unsolved */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="previous_unsolved">
            {t("PreviousExams.table.previous_unsolved")}
          </Label>
          {previousUnsolved && (
            <a
              href={previousUnsolved || ""}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("PreviousExams.EditExams.viewFile")}
            </a>
          )}
          <Input
            type="file"
            id="previous_unsolved"
            {...register("previous_unsolved")}
          />
        </div>

        {/* Short Second */}
        {/* <div className="flex flex-col gap-2">
          <Label htmlFor="short_second">
            {t("PreviousExams.EditExams.short_second")}
          </Label>
          {shortSecondPreview && (
            <a
              href={shortSecondPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("PreviousExams.EditExams.viewFile")}
            </a>
          )}
          <Input type="file" id="short_second" {...register("short_second")} />
        </div> */}

        {/* Solved Exams */}
        {/* <div className="flex flex-col gap-2">
          <Label htmlFor="solved_exams">
            {t("PreviousExams.EditExams.solved_exams")}
          </Label>
          {solvedExamsPreview && (
            <a
              href={solvedExamsPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("PreviousExams.EditExams.viewFile")}
            </a>
          )}
          <Input type="file" id="solved_exams" {...register("solved_exams")} />
        </div> */}

        {/* Unsolved Exams */}
        {/* <div className="flex flex-col gap-2">
          <Label htmlFor="unsolved_exams">
            {t("PreviousExams.EditExams.unsolved_exams")}
          </Label>
          {unsolvedExamsPreview && (
            <a
              href={unsolvedExamsPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("PreviousExams.EditExams.viewFile")}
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
            {t("PreviousExams.EditExams.final_review")}
          </Label>
          {finalReviewPreview && (
            <a
              href={finalReviewPreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("PreviousExams.EditExams.viewFile")}
            </a>
          )}
          <Input type="file" id="final_review" {...register("final_review")} />
        </div> */}

        {/* Submit */}
        <Can permission={permissions.previousExams.update}>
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
                t("PreviousExams.EditExams.update")
              )}
            </Button>
          </div>
        </Can>
      </div>
      <ToastContainer />
    </form>
  );
}
