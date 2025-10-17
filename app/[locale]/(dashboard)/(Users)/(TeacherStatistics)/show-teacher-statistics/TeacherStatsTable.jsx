"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Controller, useForm } from "react-hook-form";
import Select from "react-select";
import { useTranslations } from "next-intl";
import { useState, useEffect } from "react";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function TeacherStatsTable({ teacherStatsHook }) {
  const {
    data,
    loading,
    grades,
    courses,
    loadingGrades,
    loadingCourses,
    selectedDate,
    setSelectedDate,
    selectedGrade,
    setSelectedGrade,
    selectedCourse,
    setSelectedCourse,
  } = teacherStatsHook;

  const t = useTranslations();
  const locale = t("locale");
  // console.log("data", data);

  // React Hook Form
  const {
    formState: { errors },
    control,
    reset,
  } = useForm();

  const columns = [
    {
      key: "teacher_name",
      label: t("TeacherStats.table.teacherName"),
    },
    {
      key: "date",
      label: t("TeacherStats.table.date"),
    },
    {
      key: "total_availability_hours",
      label: t("TeacherStats.table.availabilityHours"),
    },
    {
      key: "total_booked_hours",
      label: t("TeacherStats.table.bookedHours"),
    },
    {
      key: "utilization_rate",
      label: t("TeacherStats.table.utilizationRate"),
    },
  ];

  // Calculate utilization rate
  const calculateUtilizationRate = (availabilityHours, bookedHours) => {
    if (availabilityHours === 0) return "0%";
    const rate = (bookedHours / availabilityHours) * 100;
    return `${Math.round(rate)}%`;
  };

  const handleGradeChange = (selectedGrade) => {
    if (selectedGrade?.value) {
      setSelectedGrade(selectedGrade.value);
      reset((prevValues) => ({
        ...prevValues,
        course_id: null,
      }));
    }
  };

  const handleCourseChange = (selectedCourse) => {
    if (selectedCourse?.value) {
      setSelectedCourse(selectedCourse.value);
    }
  };

  return (
    <Card>
      {/* Filters Section */}
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Date Picker */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              {t("TeacherStats.filters.date")}
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? (
                    format(selectedDate, "PPP")
                  ) : (
                    <span>{t("TeacherStats.filters.selectDate")}</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Grade Select */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              {t("TeacherStats.filters.grade")}
            </Label>
            <Controller
              control={control}
              name="grade_id"
              render={({ field: { onChange, value, ref } }) => (
                <Select
                  inputRef={ref}
                  isClearable={false}
                  isSearchable={false}
                  name="grade_id"
                  options={grades}
                  className="react-select"
                  classNamePrefix="select"
                  onChange={(val) => {
                    onChange(val);
                    handleGradeChange(val);
                  }}
                  value={
                    grades.find((grade) => grade.value === selectedGrade) ||
                    null
                  }
                  isDisabled={loadingGrades}
                  placeholder={t("TeacherStats.filters.selectGrade")}
                />
              )}
            />
          </div>

          {/* Course Select */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              {t("TeacherStats.filters.course")}
            </Label>
            <Controller
              control={control}
              name="course_id"
              render={({ field: { onChange, value, ref } }) => (
                <Select
                  inputRef={ref}
                  isClearable={false}
                  isSearchable={false}
                  name="course_id"
                  options={courses}
                  className="react-select"
                  classNamePrefix="select"
                  onChange={(val) => {
                    onChange(val);
                    handleCourseChange(val);
                  }}
                  value={
                    courses.find((course) => course.value === selectedCourse) ||
                    null
                  }
                  isDisabled={loadingCourses || !selectedGrade}
                  placeholder={t("TeacherStats.filters.selectCourse")}
                />
              )}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column, index) => (
              <TableHead key={column.key}>
                {index === columns.length - 1 ? (
                  <div style={{ textAlign: "start", width: "100%" }}>
                    {column.label}
                  </div>
                ) : (
                  column.label
                )}
              </TableHead>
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
          ) : !selectedDate ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center">
                <div className="flex justify-center items-center h-[277px] text-muted-foreground">
                  {t("TeacherStats.table.selectDate")}
                </div>
              </TableCell>
            </TableRow>
          ) : data?.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center">
                <div className="flex justify-center items-center h-[277px] text-muted-foreground">
                  {t("TeacherStats.table.noData")}
                </div>
              </TableCell>
            </TableRow>
          ) : (
            data?.map((item, index) => (
              <TableRow key={item.teacher_id}>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.teacher_name}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.date}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.total_availability_hours}{" "}
                  {t("TeacherStats.table.hours")}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.total_booked_hours} {t("TeacherStats.table.hours")}
                </TableCell>
                <TableCell className="text-card-foreground/80">
                  <div style={{ textAlign: "start", width: "100%" }}>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        parseFloat(
                          calculateUtilizationRate(
                            item.total_availability_hours,
                            item.total_booked_hours
                          )
                        ) >= 80
                          ? "bg-green-100 text-green-800"
                          : parseFloat(
                              calculateUtilizationRate(
                                item.total_availability_hours,
                                item.total_booked_hours
                              )
                            ) >= 50
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {calculateUtilizationRate(
                        item.total_availability_hours,
                        item.total_booked_hours
                      )}
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
