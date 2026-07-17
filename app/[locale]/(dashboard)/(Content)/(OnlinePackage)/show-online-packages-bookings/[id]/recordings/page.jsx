"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import { useOnlinePackageBookingsHook } from "../../../hooks/useOnlinePackageBookings";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Icon } from "@iconify/react";

export default function BookingRecordingsListPage({ params }) {
  const { id } = params;
  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  const {
    currentData,
    loading,
    getCurrentData,
  } = useOnlinePackageBookingsHook();

  useEffect(() => {
    getCurrentData(id);
  }, [id]);

  const handleBack = () => {
    router.push(`/${locale}/show-online-packages-bookings/${id}`);
  };

  const handleSelectSession = (itemId) => {
    router.push(`/${locale}/show-online-packages-bookings/${id}/recordings/${itemId}`);
  };

  const columns = [
    {
      key: "day_date",
      label: t("OnlinePackageBookings.view.dayDate"),
    },
    { key: "from_time", label: t("OnlinePackageBookings.view.fromTime") },
    { key: "to_time", label: t("OnlinePackageBookings.view.toTime") },
    { key: "action", label: t("OnlinePackageBookings.view.recordingsTitle") || "Recordings" },
  ];

  return (
    <section className="py-6 space-y-6">
      {/* Title & Back Button */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={handleBack}
          className="rounded-full"
        >
          {locale === "ar" ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
        </Button>
        <h3 className="text-2xl font-medium text-default-800">
          {t("OnlinePackageBookings.view.recordingsTitle")}
        </h3>
      </div>

      {/* Booking Context */}
      {!loading && currentData && (
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-muted-foreground">
                {t("OnlinePackageBookings.view.PackageName")}
              </span>
              <span className="text-default-800 font-medium">
                {currentData?.package_name || "---"}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-muted-foreground">
                {t("OnlinePackageBookings.view.courseName")}
              </span>
              <span className="text-default-800 font-medium">
                {currentData?.course_name || "---"}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-muted-foreground">
                {t("OnlinePackageBookings.view.TeacherName")}
              </span>
              <span className="text-default-800 font-medium">
                {currentData?.teacher || "---"}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-muted-foreground">
                {t("OnlinePackageBookings.view.StudentName")}
              </span>
              <span className="text-default-800 font-medium flex flex-wrap gap-1">
                {currentData?.users?.map((user, i) => (
                  <span key={user.id}>
                    {user.name} {i < currentData?.users?.length - 1 ? "-" : ""}
                  </span>
                ))}
              </span>
            </div>
          </div>
        </Card>
      )}

      {/* Sessions List Table */}
      <Card>
        <div className="flex justify-between items-center text-xl font-medium text-default-800 p-4 border-b">
          <h4>{t("OnlinePackageBookings.title")}</h4>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.key}>{column.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  <div className="flex justify-center items-center h-[200px]">
                    <CircularProgress
                      value="50"
                      color="primary"
                      loading
                      size="xs"
                      className="w-8 h-8"
                    />
                  </div>
                </TableCell>
              </TableRow>
            ) : currentData?.items?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center py-8 text-muted-foreground">
                  {t("OnlinePackageBookings.view.noRecordings")}
                </TableCell>
              </TableRow>
            ) : (
              currentData?.items?.map((item) => (
                <TableRow key={item.id} className="hover:bg-muted/40 transition-colors">
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.day_date}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.from_time}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.to_time}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSelectSession(item.id)}
                      className="flex items-center gap-2"
                    >
                      <Icon icon="heroicons:video-camera" className="w-4 h-4" />
                      {t("OnlinePackageBookings.view.viewRecordings")}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </section>
  );
}
