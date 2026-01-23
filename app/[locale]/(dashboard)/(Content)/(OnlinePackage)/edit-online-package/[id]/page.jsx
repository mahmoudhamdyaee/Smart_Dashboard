import React from "react";
import { useTranslations } from "next-intl";
import EditOnlinePackageForm from "./EditOnlinePackageForm";

export default function EditOnlinePackage({ params ,searchParams}) {
  const t = useTranslations();
  const { id } = params;

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("OnlinePackage.EditOnlinePackage.title")}
      </div>
      <div className="form_container w-[90%] mx-auto min-h-[50vh]">
        <EditOnlinePackageForm id={id} searchParams={searchParams} />
      </div>
    </section>
  );
}
