"use client";
import { useTranslations } from "next-intl";
import OnlinePackageTable from "./OnlinePackageTable";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";


export default function ShowOnlinePackages() {
  const t = useTranslations();
const router = useRouter();
  return (
    <section className="py-6">
      <div className="flex justify-between items-center text-2xl font-medium text-default-800 py-8">
        <h3>{t("OnlinePackage.title")}</h3>
        {/* <Button onClick={() => router.push("store-online-package")}>{t("OnlinePackage.addOnlinePackage")}</Button> */}
      </div>
      <OnlinePackageTable />
    </section>
  );
}
