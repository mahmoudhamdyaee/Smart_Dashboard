import React from "react";
import { useTranslations } from "next-intl";
import StoreOnlinePackageForm from "./StoreOnlinePackageForm";

export default function StoreOnlinePackage() {
  const t = useTranslations();
  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("Packages.StoreOnlinePackages.create")}
      </div>
      <div className="form_container w-[90%] mx-auto min-h-[50vh]">
        <StoreOnlinePackageForm />
      </div>
    </section>
  );
}
