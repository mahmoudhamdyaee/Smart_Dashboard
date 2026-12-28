"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import TableEmptyRow from "@/components/TableEmptyRow";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ProfitArchiveTable({ profitArchiveHook }) {
  const { data, loading, searchQuery, setSearchQuery } = profitArchiveHook;
  const t = useTranslations();

  const columns = [
    { key: "name", label: t("ProfitArchive.table.name") },
    { key: "courses_profit", label: t("ProfitArchive.table.courses_profit") },
    { key: "books_profit", label: t("ProfitArchive.table.books_profit") },
    { key: "total", label: t("ProfitArchive.table.total") },
    { key: "cleared_at", label: t("ProfitArchive.table.cleared_at") },
  ];

  return (
    <Card>
      {/*  Search Input */}
      <div className="p-4">
        <input
          dir="rtl"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("ProfitArchive.searchPlaceholder")}
          className="w-full p-2 border rounded outline-none"
        />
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
            <TableEmptyRow
              colSpan={columns.length}
              text={t("ProfitArchive.table.noArchives")}
              className="h-[150px] py-0 text-default-500 font-medium"
            />
          ) : (
            data.map((item) => (
              <TableRow key={item.teacher_id}>
                <TableCell className="font-medium">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span>{item.name}</span>
                    {(item.is_deleted || item.teacher_is_deleted || item.deleted_at) && (
                      <Badge
                        color="destructive"
                        variant="soft"
                        className="text-[11px] whitespace-nowrap"
                      >
                        {t("Teachers.deletedBadge")}
                      </Badge>
                    )}
                  </div>
                </TableCell>

                <TableCell>
                  {item.archives && item.archives.length > 0 ? (
                    item.archives.map((archive, index) => (
                      <div key={index} className="py-1 border-b last:border-b-0">
                        {archive.courses_profit}
                      </div>
                    ))
                  ) : (
                    <span>-</span>
                  )}
                </TableCell>

                <TableCell>
                  {item.archives && item.archives.length > 0 ? (
                    item.archives.map((archive, index) => (
                      <div key={index} className="py-1 border-b last:border-b-0">
                        {archive.books_profit}
                      </div>
                    ))
                  ) : (
                    <span>-</span>
                  )}
                </TableCell>

                <TableCell className="font-medium">
                  {item.archives && item.archives.length > 0 ? (
                    item.archives.map((archive, index) => (
                      <div key={index} className="py-1 border-b last:border-b-0">
                        {archive.total}
                      </div>
                    ))
                  ) : (
                    <span>-</span>
                  )}
                </TableCell>

                <TableCell>
                  {item.archives && item.archives.length > 0 ? (
                    item.archives.map((archive, index) => (
                      <div key={index} className="py-1 border-b last:border-b-0">
                        {archive.cleared_at}
                      </div>
                    ))
                  ) : (
                    <span>-</span>
                  )}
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
