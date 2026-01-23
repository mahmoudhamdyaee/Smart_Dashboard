"use client";
import React, { useEffect } from "react";
import { useOnlinePackageHook } from "../../hooks/useOnlinePackage";
import StoreOnlinePackageForm from "../../store-online-package/StoreOnlinePackageForm";
import { CircularProgress } from "@/components/ui/progress";

export default function EditOnlinePackageForm({ id, searchParams }) {
  const { getCurrentData, currentData, loading, EditData, isPending } =
    useOnlinePackageHook();

  useEffect(() => {
    if (id) {
      getCurrentData(id);
    }
  }, [id]);

  if (loading && !currentData) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <CircularProgress value="50" color="primary" loading size="lg" />
      </div>
    );
  }

  return (
    <StoreOnlinePackageForm
      isEdit={true}
      data={currentData}
      handleUpdate={(values) => EditData(id, values, searchParams)}
      isPending={isPending}
    />
  );
}
