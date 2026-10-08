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
import { useExamBanksHook } from "../../hooks/useExamBanksHook";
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

  const { EditData, loading, currentData, getCurrentData } = useExamBanksHook();

  const [imagePreview, setImagePreview] = useState(null);
  const [bank, setBank] = useState(null);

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
  const [solvedExamsPreview, setSolvedExamsPreview] = useState(null);
  const [unsolvedExamsPreview, setUnsolvedExamsPreview] = useState(null);
  // const [finalReviewPreview, setFinalReviewPreview] = useState(null);

  // Getting Current bank Data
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
    // setBank(currentData?.bank);
    // setImagePreview(currentData?.image);
    // setShortSecondPreview(currentData?.short_second);
    setSolvedExamsPreview(currentData?.solved);
    setUnsolvedExamsPreview(currentData?.unsolved);
    // setFinalReviewPreview(currentData?.final_review);
  }, [currentData]);

  const onSubmit = (values) => {
    EditData(id, values, locale);
    // console.log(values);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 gap-6">
        {/* Short first */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="solved">{t("ExamBanks.table.solved")}</Label>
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
          <Input type="file" id="solved" {...register("solved")} />
        </div>

        {/* Short Second */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="unsolved">{t("ExamBanks.table.unsolved")}</Label>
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
          <Input type="file" id="unsolved" {...register("unsolved")} />
        </div>

        {/* Submit */}
        <Can permission={permissions.examBanks.update}>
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
                t("ExamBanks.EditExamBanks.update")
              )}
            </Button>
          </div>
        </Can>
      </div>
      <ToastContainer />
    </form>
  );
}
