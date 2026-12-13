"use client";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Pagination from "@mui/material/Pagination";
import { Box } from "@mui/material";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStudentsWhatsappHook } from "../hooks/useStudentsWhatsappHook";

export default function StudentsWhatsappPage() {
  const t = useTranslations("StudentsWhatsapp");
  const [message, setMessage] = useState("");
  const {
    students,
    grades,
    loading,
    gradesLoading,
    pagination,
    page,
    setPage,
    gradeId,
    setGradeId,
    search,
    setSearch,
  } = useStudentsWhatsappHook();

  const handleSendWhatsApp = (student) => {
    if (!student?.whatsapp_url) {
      toast.error(t("noPhoneToast"));
      return;
    }

    const trimmed = message.trim();
    if (!trimmed) {
      toast.warning(t("messageRequiredToast"));
      return;
    }

    const url = `${student.whatsapp_url}?text=${encodeURIComponent(trimmed)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const totalPages = pagination?.last_page || 1;
  const perPage = pagination?.per_page || 15;

  return (
    <section className="py-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-default-800">{t("title")}</h1>
          <p className="text-sm text-default-500 mt-1">{t("subtitle")}</p>
        </div>
        <div className="text-base font-medium text-default-700 bg-default-100 px-4 py-2 rounded-lg">
          {t("totalStudents")}: {pagination?.total ?? 0}
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">{t("messageLabel")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t("messagePlaceholder")}
            rows={4}
            className="resize-y"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-default-700 mb-1.5">
                {t("gradeFilter")}
              </label>
              <select
                value={gradeId}
                onChange={(e) => setGradeId(e.target.value)}
                disabled={gradesLoading}
                className="w-full h-10 rounded-md border border-default-300 bg-background px-3 py-2 text-sm text-default-800 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">{t("allGrades")}</option>
                {grades.map((grade) => (
                  <option key={grade.id} value={String(grade.id)}>
                    {grade.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-default-700 mb-1.5">
                {t("table.name")} / {t("table.phone")}
              </label>
              <Input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("searchPlaceholder")}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">{t("table.index")}</TableHead>
                  <TableHead>{t("table.name")}</TableHead>
                  <TableHead>{t("table.phone")}</TableHead>
                  <TableHead>{t("table.grade")}</TableHead>
                  <TableHead className="text-end">{t("table.action")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <TableRow key={idx}>
                      <TableCell colSpan={5} className="h-12">
                        <div className="h-4 bg-default-200 rounded animate-pulse w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : students.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10 text-default-500">
                      {t("emptyState")}
                    </TableCell>
                  </TableRow>
                ) : (
                  students.map((student, idx) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium text-default-600">
                        {(page - 1) * perPage + idx + 1}
                      </TableCell>
                      <TableCell className="font-medium text-default-900">
                        {student.name}
                      </TableCell>
                      <TableCell dir="ltr" className="text-default-700">
                        {student.phone || (
                          <span className="text-default-400">{t("noPhone")}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-default-700">
                        {student.grade_name || "-"}
                      </TableCell>
                      <TableCell className="text-end">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={!student.whatsapp_url}
                          onClick={() => handleSendWhatsApp(student)}
                          className="h-8 px-3 text-xs border-emerald-500/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 gap-1.5 hover:text-black/80"
                        >
                          <Icon icon="logos:whatsapp-icon" className="w-4 h-4" />
                          <span>{t("sendButton")}</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <Box dir="ltr" className="flex justify-center mt-4 p-2 rounded-md">
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_event, value) => setPage(value)}
            variant="outlined"
            shape="rounded"
            sx={{
              "& .MuiPaginationItem-page.Mui-selected": {
                backgroundColor: "#2563eb",
                color: "#fff",
              },
              "& .MuiPaginationItem-page": {
                backgroundColor: "#e0e7ff",
                color: "#2563eb",
              },
            }}
          />
        </Box>
      )}
    </section>
  );
}
