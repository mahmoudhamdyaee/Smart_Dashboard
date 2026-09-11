import { useTranslations } from "next-intl";
import TeacherAvailabilitiesTable from "./TeacherAvailabilitiesTable";

export default function AllOnlineTeacherAvailabilitiesPage() {
  const t = useTranslations();

  return (
    <section className="py-6">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("TeacherAvailabilities.title")}
        </div>
        {/* Total records */}
        {/* <div className="text-2xl font-medium text-default-800 py-8">
          {t("TeacherAvailabilities.total")}: {hook.pagination?.total ?? 0}
        </div> */}
      </div>
      <TeacherAvailabilitiesTable/>
    </section>
  );
}
