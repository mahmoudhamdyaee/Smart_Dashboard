"use client";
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
import { useTranslations } from "next-intl";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useEffect } from "react";
import { usePrivateClassesHook } from "../hooks/usePrivateClassesHook";

export default function PrivateClassesTable() {
  const { data, loading, getData } = usePrivateClassesHook();
  const t = useTranslations();
  const locale = t("locale");

  const columns = [
    { key: "name", label: t("PrivateClasses.table.name") },
    { key: "phone", label: t("PrivateClasses.table.phone") },
    { key: "date_time", label: t("PrivateClasses.table.date_time") },
    { key: "hours", label: t("PrivateClasses.table.hours") },
    { key: "subject", label: t("PrivateClasses.table.subject") },
    { key: "grade", label: t("PrivateClasses.table.grade") },
    { key: "address", label: t("PrivateClasses.table.address") },
    { key: "governorate", label: t("PrivateClasses.table.governorate") },
  ];

  useEffect(() => {
    getData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card>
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
          ) : data?.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center">
                <div className="flex justify-center items-center h-[277px] text-muted-foreground">
                  {t("PrivateClasses.noData")}
                </div>
              </TableCell>
            </TableRow>
          ) : (
            data?.map((item) => (
              <TableRow key={item.id}>
                {/* name */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.name}
                </TableCell>

                {/* phone */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.phone}
                </TableCell>

                {/* date_time */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.date_time}
                </TableCell>

                {/* hours */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.hours}
                </TableCell>

                {/* subject */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.private_subject_name}
                </TableCell>

                {/* grade */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.grade_name}
                </TableCell>

                {/* address */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.address}
                </TableCell>

                {/* governorate */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.governorate}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <ToastContainer />
    </Card>
  );
}

