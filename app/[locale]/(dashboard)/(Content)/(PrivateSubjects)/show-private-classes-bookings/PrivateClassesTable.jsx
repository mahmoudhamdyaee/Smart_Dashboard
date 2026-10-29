"use client";
import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Select from "react-select";
import { usePrivateClassesHook } from "../hooks/usePrivateClassesHook";
import { STAGE_OPTIONS } from "../hooks/usePrivateSubjectsHook";
import CommonPagination from "@/components/CommonPagination";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CalendarIcon } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";
import SettleConfirmationModal from "./components/SettleConfirmationModal";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";

export default function PrivateClassesTable() {
  const { can, canAny } = useCan();
  const {
    data,
    loading,
    getData,
    settleBooking,
    generatePaymentLink,
    deleteData,
    pagination,
    deletingId,
    settlingId,
    metaStats,
    fetchSubjects,
  } = usePrivateClassesHook();

  const t = useTranslations();
  const locale = useLocale();
  const isAr = locale === "ar";
  const router = useRouter();

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState(null);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState(null);
  const [stageFilter, setStageFilter] = useState(null);
  const [subjectFilter, setSubjectFilter] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [page, setPage] = useState(1);
  const [allSubjects, setAllSubjects] = useState([]);

  // Modals
  const [isSettleOpen, setIsSettleOpen] = useState(false);
  const [settlingBooking, setSettlingBooking] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletedBooking, setDeletedBooking] = useState(null);

  const debouncedSearch = useDebounce(searchQuery, 500);

  // Load subjects for filter lookup ONLY when stageFilter is chosen
  useEffect(() => {
    if (stageFilter) {
      fetchSubjects(stageFilter).then((res) => {
        if (res) setAllSubjects(res);
      });
    } else {
      setAllSubjects([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageFilter]);

  const stagesOptions = STAGE_OPTIONS.map((st) => ({
    value: st.value,
    label: isAr ? st.labelAr : st.labelEn,
  }));

  // Subjects filtered strictly based on selected stage
  const filteredSubjects = React.useMemo(() => {
    if (!stageFilter) return [];
    const stageNum = Number(stageFilter);
    return allSubjects
      .filter((s) => {
        let subStage = s.stage_id ? Number(s.stage_id) : null;
        if (!subStage && s.grade_id) {
          const g = Number(s.grade_id);
          subStage = g <= 5 ? 1 : g <= 9 ? 2 : 3;
        }
        return subStage === stageNum;
      })
      .map((s) => ({
        value: s.id,
        label: `${s.name_ar || s.name}${s.grade_name ? ` (${s.grade_name})` : ""}`,
      }));
  }, [allSubjects, stageFilter]);

  const statusOptions = [
    { value: "pending", label: t("PrivateClasses.table.pending") },
    { value: "completed", label: t("PrivateClasses.table.completed") },
    { value: "cancelled", label: t("PrivateClasses.table.cancelled") },
  ];

  const paymentStatusOptions = [
    { value: "paid", label: t("PrivateClasses.table.paid") },
    { value: "unpaid", label: t("PrivateClasses.table.unpaid") },
  ];

  const loadData = () => {
    const formattedStartDate = startDate ? format(startDate, "yyyy-MM-dd") : null;
    const formattedEndDate = endDate ? format(endDate, "yyyy-MM-dd") : null;
    getData({
      search: debouncedSearch,
      page,
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      status: statusFilter,
      payment_status: paymentStatusFilter,
      stage_id: stageFilter,
      private_subject_id: subjectFilter,
    });
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    debouncedSearch,
    page,
    statusFilter,
    paymentStatusFilter,
    stageFilter,
    subjectFilter,
    startDate,
    endDate,
  ]);

  useEffect(() => {
    setPage(1);
  }, [
    debouncedSearch,
    statusFilter,
    paymentStatusFilter,
    stageFilter,
    subjectFilter,
    startDate,
    endDate,
  ]);

  const handleSettleConfirm = async (id) => {
    try {
      await settleBooking(id);
      setIsSettleOpen(false);
      setSettlingBooking(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteConfirm = async () => {
    if (deletedBooking?.id) {
      await deleteData(deletedBooking.id);
      setIsDeleteOpen(false);
      setDeletedBooking(null);
    }
  };

  const handleCopyPaymentLink = (url) => {
    if (url && navigator.clipboard) {
      navigator.clipboard.writeText(url);
      toast.success(t("PrivateClasses.toast.linkCopied"));
    }
  };

  const handleShareWhatsApp = (url, phone, studentName) => {
    const cleanPhone = phone ? phone.replace(/[^0-9]/g, "") : "";
    const msg = encodeURIComponent(
      isAr
        ? `مرحباً ${studentName || ""}، رابط الدفع لحصة التدريس المنزلي عبر MyFatoorah:\n${url}`
        : `Hello ${studentName || ""}, payment link for your home tutoring class:\n${url}`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${msg}`, "_blank");
  };

  const columns = [
    { key: "student", label: t("PrivateClasses.table.student") },
    { key: "teacher", label: t("PrivateClasses.table.teacher") },
    { key: "subject", label: t("PrivateClasses.table.subject") },
    { key: "grade", label: t("PrivateClasses.table.grade") },
    { key: "date_time", label: t("PrivateClasses.table.date_time") },
    { key: "pricing", label: t("PrivateClasses.table.total_price") },
    { key: "shares", label: isAr ? "النسب (80% / 20%)" : "Shares (80% / 20%)" },
    { key: "payment", label: t("PrivateClasses.table.payment_status") },
    { key: "status", label: t("PrivateClasses.table.booking_status") },
    { key: "actions", label: t("PrivateClasses.table.actions") },
  ];

  return (
    <>
      {/* Title */}
      <div className="py-6">
        <h2 className="text-2xl font-medium text-default-800">
          {t("PrivateClasses.title")}
        </h2>
      </div>

      {/* Overview / Stats - Identical to /online-settlement-teacher */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between pb-6">
        <div>
          <div className="mt-2 space-y-1 text-sm text-muted-foreground">
            <p>
              {t("PrivateClasses.stats.totalRevenue")}:{" "}
              <span className="font-medium text-black dark:text-white">
                {metaStats?.total_revenue || 0} {t("PrivateClasses.currency")}
              </span>
            </p>
            <p>
              {t("PrivateClasses.stats.totalTeacherDue")}:{" "}
              <span className="font-medium text-black dark:text-white">
                {metaStats?.total_teacher_due || 0} {t("PrivateClasses.currency")}
              </span>
            </p>
            <p>
              {t("PrivateClasses.stats.totalPlatformProfit")}:{" "}
              <span className="font-medium text-black dark:text-white">
                {metaStats?.total_platform_profit || 0} {t("PrivateClasses.currency")}
              </span>
            </p>
            <p>
              {t("PrivateClasses.stats.completedCount")}:{" "}
              <span className="font-medium text-black dark:text-white">
                {metaStats?.completed_count || 0}
              </span>
            </p>
            <p>
              {t("PrivateClasses.stats.pendingCount")}:{" "}
              <span className="font-medium text-black dark:text-white">
                {metaStats?.pending_count || 0}
              </span>
            </p>
          </div>
        </div>

        {/* Create Booking Button -> Routes to /store-private-class-booking */}
        <Can permission={permissions.privateCourses.create}>
          <div className="flex flex-col items-end gap-1">
            <Button
              color="primary"
              onClick={() => router.push(`/${locale}/store-private-class-booking`)}
            >
              <Icon icon="heroicons:plus" className="w-5 h-5 ltr:mr-2 rtl:ml-2" />
              {t("PrivateClasses.createBooking")}
            </Button>
          </div>
        </Can>
      </div>

      {/* Filters above Card (matching AllusersTypeTable & PackagesReservationsTable) */}
      <div className="mb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-4">
        {/* Stage Filter */}
        <Select
          isClearable
          isSearchable
          name="stage"
          className="react-select"
          placeholder={t("PrivateClasses.table.filterStage") || (isAr ? "فلترة بالمرحلة الدراسية" : "Filter by Stage")}
          classNamePrefix="select"
          options={stagesOptions}
          onChange={(selectedOption) => {
            setStageFilter(selectedOption ? selectedOption.value : null);
            setSubjectFilter(null);
          }}
          value={stagesOptions.find((opt) => opt.value === stageFilter) || null}
        />

        {/* Subject Filter (strictly dependent on Stage) */}
        <Select
          isClearable
          isSearchable
          name="subject"
          className="react-select"
          isDisabled={!stageFilter}
          placeholder={
            !stageFilter
              ? (isAr ? "اختر المرحلة أولاً لفلترة المواد" : "Select stage first")
              : filteredSubjects.length === 0
              ? (isAr ? "لا توجد مواد لهذه المرحلة" : "No subjects for this stage")
              : (t("PrivateClasses.table.filterSubject") || (isAr ? "فلترة بالمادة" : "Filter by Subject"))
          }
          classNamePrefix="select"
          options={filteredSubjects}
          onChange={(selectedOption) => {
            setSubjectFilter(selectedOption ? selectedOption.value : null);
          }}
          value={filteredSubjects.find((opt) => opt.value === subjectFilter) || null}
        />

        {/* Status Filter */}
        <Select
          isClearable
          isSearchable={false}
          name="status"
          className="react-select"
          placeholder={t("PrivateClasses.table.allStatus")}
          classNamePrefix="select"
          options={statusOptions}
          onChange={(selectedOption) => {
            setStatusFilter(selectedOption ? selectedOption.value : null);
          }}
          value={statusOptions.find((opt) => opt.value === statusFilter) || null}
        />

        {/* Payment Status Filter */}
        <Select
          isClearable
          isSearchable={false}
          name="payment_status"
          className="react-select"
          placeholder={t("PrivateClasses.table.allPaymentStatus")}
          classNamePrefix="select"
          options={paymentStatusOptions}
          onChange={(selectedOption) => {
            setPaymentStatusFilter(selectedOption ? selectedOption.value : null);
          }}
          value={paymentStatusOptions.find((opt) => opt.value === paymentStatusFilter) || null}
        />

        {/* Start Date Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal min-w-[200px]",
                !startDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {startDate ? format(startDate, "PPP") : <span>{t("PrivateClasses.table.startDate")}</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={startDate} onSelect={setStartDate} />
          </PopoverContent>
        </Popover>

        {/* End Date Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal min-w-[200px]",
                !endDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {endDate ? format(endDate, "PPP") : <span>{t("PrivateClasses.table.endDate")}</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={endDate} onSelect={setEndDate} />
          </PopoverContent>
        </Popover>
      </div>

      <Card>
        {/* Search Input (matching AllusersTypeTable exactly) */}
        <div className="p-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("PrivateClasses.searchPlaceholder")}
            className="w-full p-2 border rounded outline-none"
          />
        </div>

        {/* Table */}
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
                  <div className="flex justify-center items-center h-[277px]">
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
            ) : !data || data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  <div className="flex justify-center items-center h-[277px] text-muted-foreground">
                    {t("PrivateClasses.noData")}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((item) => {
                const studentName = item.student_name || item.name;
                const studentPhone = item.student_phone || item.phone;
                const studentWhatsapp =
                  item.student_whatsapp_url ||
                  (studentPhone ? `https://wa.me/${studentPhone.replace(/[^0-9]/g, "")}` : null);

                const teacherWhatsapp =
                  item.teacher_whatsapp_url ||
                  (item.teacher_phone ? `https://wa.me/${item.teacher_phone.replace(/[^0-9]/g, "")}` : null);

                const isPaid = item.payment_status === "paid";
                const isCompleted = item.status === "completed" || item.is_settled;
                const isCancelled = item.status === "cancelled";

                return (
                  <TableRow key={item.id}>
                    {/* Student Info with WhatsApp */}
                    <TableCell className="font-medium text-card-foreground/80">
                      <div>
                        <div>{studentName}</div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                          <span>{studentPhone}</span>
                          {studentWhatsapp && (
                            <a
                              href={studentWhatsapp}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#25D366] hover:opacity-80"
                              title={isAr ? "مراسلة عبر واتساب" : "WhatsApp"}
                            >
                              <Icon icon="ri:whatsapp-fill" className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </TableCell>

                    {/* Teacher Info with WhatsApp */}
                    <TableCell className="font-medium text-card-foreground/80">
                      <div>
                        <div>{item.teacher_name || "—"}</div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                          <span>{item.teacher_phone}</span>
                          {teacherWhatsapp && (
                            <a
                              href={teacherWhatsapp}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#25D366] hover:opacity-80"
                              title={isAr ? "مراسلة عبر واتساب" : "WhatsApp"}
                            >
                              <Icon icon="ri:whatsapp-fill" className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </TableCell>

                    {/* Subject */}
                    <TableCell className="font-medium text-card-foreground/80">
                      {item.private_subject_name || "—"}
                    </TableCell>

                    {/* Grade & Stage */}
                    <TableCell className="font-medium text-card-foreground/80">
                      <div>{item.grade_name || item.stage_name || "—"}</div>
                      {item.stage_name && item.grade_name && (
                        <div className="text-xs text-muted-foreground">
                          {item.stage_name}
                        </div>
                      )}
                    </TableCell>

                    {/* Date/Time & Hours */}
                    <TableCell className="font-medium text-card-foreground/80">
                      <div>{item.date_time}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.hours} {isAr ? "ساعة" : "hrs"}
                      </div>
                    </TableCell>

                    {/* Total Price */}
                    <TableCell className="font-medium text-card-foreground/80">
                      {item.total_price} {t("PrivateClasses.currency")}
                    </TableCell>

                    {/* Shares: Teacher (80%) vs Platform (20%) */}
                    <TableCell className="font-medium text-card-foreground/80 text-xs">
                      <div>
                        {isAr ? "مدرس" : "T"}: {item.teacher_share} {t("PrivateClasses.currency")}
                      </div>
                      <div className="font-semibold text-foreground">
                        {isAr ? "منصة" : "P"}: {item.platform_share} {t("PrivateClasses.currency")}
                      </div>
                    </TableCell>

                    {/* Payment Status */}
                    <TableCell className="font-medium text-card-foreground/80">
                      <div className="flex flex-col gap-1 items-start">
                        {isPaid ? (
                          <Badge color="success" variant="soft">
                            {t("PrivateClasses.table.paid")}
                          </Badge>
                        ) : (
                          <Badge color="warning" variant="soft">
                            {t("PrivateClasses.table.unpaid")}
                          </Badge>
                        )}

                        {/* Copy / WhatsApp icons if unpaid */}
                        {!isPaid && item.payment_url && (
                          <div className="flex items-center gap-1 mt-1">
                            <button
                              type="button"
                              onClick={() => handleCopyPaymentLink(item.payment_url)}
                              className="text-muted-foreground hover:text-primary"
                              title={t("PrivateClasses.table.copyPaymentLink")}
                            >
                              <Icon icon="heroicons:clipboard-document" className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleShareWhatsApp(item.payment_url, studentPhone, studentName)
                              }
                              className="text-[#25D366] hover:opacity-80"
                              title={t("PrivateClasses.table.shareWhatsApp")}
                            >
                              <Icon icon="ri:whatsapp-fill" className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </TableCell>

                    {/* Booking Status */}
                    <TableCell className="font-medium text-card-foreground/80">
                      <div>
                        {isCompleted ? (
                          <Badge color="success" variant="soft">
                            {t("PrivateClasses.table.completed")}
                          </Badge>
                        ) : isCancelled ? (
                          <Badge color="destructive" variant="soft">
                            {t("PrivateClasses.table.cancelled")}
                          </Badge>
                        ) : (
                          <Badge color="warning" variant="soft">
                            {t("PrivateClasses.table.pending")}
                          </Badge>
                        )}

                        {item.is_settled && (
                          <div className="text-[10px] text-muted-foreground mt-1">
                            <span className="font-semibold text-foreground">
                              ✓ {t("PrivateClasses.table.settledBadge")}
                            </span>
                          </div>
                        )}
                      </div>
                    </TableCell>

                    {/* Actions: "تم" (Settle) & Dropdown */}
                    <TableCell className="ltr:pr-5 rtl:pl-5">
                      <div className="flex items-center gap-2">
                        {/* زر "تم" الأخضر للاعتماد والتصفية */}
                        {!item.is_settled && !isCancelled && (
                          <Can permission={permissions.privateCourses.settle}>
                            <Button
                              size="sm"
                              color="success"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-7 px-3 text-xs shadow-sm flex items-center gap-1"
                              onClick={() => {
                                setSettlingBooking(item);
                                setIsSettleOpen(true);
                              }}
                              disabled={settlingId === item.id}
                            >
                              {settlingId === item.id ? (
                                <CircularProgress size="xs" color="success" loading />
                              ) : (
                                <>
                                  <Icon icon="heroicons:check" className="w-3.5 h-3.5" />
                                  <span>{isAr ? "تم" : "Settle"}</span>
                                </>
                              )}
                            </Button>
                          </Can>
                        )}

                        {/* Dropdown Menu */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="icon"
                              color="secondary"
                              className="h-7 rounded-full bg-transparent w-7 data-[state=open]:bg-primary data-[state=open]:text-primary-foreground"
                            >
                              <Icon
                                icon="heroicons:ellipsis-horizontal"
                                className="h-6 w-6"
                              />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" avoidCollisions>
                            <DropdownMenuLabel>
                              {t("PrivateClasses.table.actionCenter.title")}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />

                            {/* Regenerate Link */}
                            {!isPaid && (
                              <DropdownMenuItem
                                onClick={async () => {
                                  await generatePaymentLink(item.id);
                                }}
                              >
                                <Icon
                                  icon="heroicons:arrow-path"
                                  className="h-4 w-4 mx-2 text-primary"
                                />
                                {t("PrivateClasses.table.regeneratePaymentLink")}
                              </DropdownMenuItem>
                            )}

                            {/* Copy Link */}
                            {item.payment_url && (
                              <DropdownMenuItem
                                onClick={() => handleCopyPaymentLink(item.payment_url)}
                              >
                                <Icon
                                  icon="heroicons:clipboard-document"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("PrivateClasses.table.copyPaymentLink")}
                              </DropdownMenuItem>
                            )}

                            {/* Share WhatsApp */}
                            {item.payment_url && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleShareWhatsApp(item.payment_url, studentPhone, studentName)
                                }
                              >
                                <Icon
                                  icon="ri:whatsapp-fill"
                                  className="h-4 w-4 mx-2 text-[#25D366]"
                                />
                                {t("PrivateClasses.table.shareWhatsApp")}
                              </DropdownMenuItem>
                            )}

                            {/* Delete */}
                            <Can permission={permissions.privateCourses.delete}>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => {
                                  setDeletedBooking(item);
                                  setIsDeleteOpen(true);
                                }}
                                className="text-destructive focus:text-destructive"
                              >
                                <Icon icon="heroicons:trash" className="h-4 w-4 mx-2" />
                                {t("PrivateClasses.table.delete")}
                              </DropdownMenuItem>
                            </Can>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        <div className="pagination my-4">
          <CommonPagination
            pagination={pagination}
            page={page}
            setPage={setPage}
          />
        </div>
      </Card>

      {/* Settle Confirmation Modal ("تم") */}
      <SettleConfirmationModal
        open={isSettleOpen}
        booking={settlingBooking}
        onClose={() => {
          setIsSettleOpen(false);
          setSettlingBooking(null);
        }}
        onConfirm={handleSettleConfirm}
        loading={settlingId === settlingBooking?.id}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setDeletedBooking(null);
        }}
        onConfirm={handleDeleteConfirm}
        title={t("PrivateClasses.DeleteConfirmationDialog.title")}
        description={t("PrivateClasses.DeleteConfirmationDialog.description")}
        cancelText={t("PrivateClasses.DeleteConfirmationDialog.cancelButtonText")}
        confirmText={t("PrivateClasses.DeleteConfirmationDialog.confirmButtonText")}
        loadingText={t("PrivateClasses.DeleteConfirmationDialog.loadingText")}
        dir={isAr ? "rtl" : "ltr"}
      />

      <ToastContainer />
    </>
  );
}
