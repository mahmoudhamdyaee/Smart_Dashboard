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
import { usePackagesReservationsHook } from "../hooks/usePackagesReservations";
import { useState } from "react";
import CommonPagination from "@/components/CommonPagination";
import Select from "react-select";
import { useDebounce } from "@/hooks/useDebounce";

export default function PackagesReservationsTable() {
  const { data, loading, getData, pagination, deletingId, deleteData } =
    usePackagesReservationsHook();
  const [searchQuery, setSearchQuery] = useState("");
  const [type, setType] = useState(null);
  const [page, setPage] = useState(1);

  const t = useTranslations();

  const columns = [
    { key: "name", label: t("PrivateClasses.table.name") },
    { key: "phone", label: t("PrivateClasses.table.phone") },
    { key: "date_time", label: t("PrivateClasses.table.date_time") },
    { key: "hours", label: t("PrivateClasses.table.hours") },
    { key: "subject", label: t("PrivateClasses.table.subject") },
    { key: "grade", label: t("PrivateClasses.table.grade") },
    { key: "address", label: t("PrivateClasses.table.address") },
    { key: "governorate", label: t("PrivateClasses.table.governorate") },
    { key: "actions", label: t("PrivateClasses.table.actions") },
  ];

  const debouncedSearch = useDebounce(searchQuery, 500);

  // reset page to 1 on search
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, type]);

  useEffect(() => {
    getData(debouncedSearch, page, type);
  }, [debouncedSearch, page, type]);
  const typeOptions = [
    { value: "Course", label: t("PackagesReservations.typeOptions.course") },
    { value: "Book", label: t("PackagesReservations.typeOptions.book") },
    { value: "Vip", label: t("PackagesReservations.typeOptions.vip") },
    { value: "Daheh", label: t("PackagesReservations.typeOptions.daheh") },
    { value: "Diamound", label: t("PackagesReservations.typeOptions.diamond") },
  ];

  return (
    <>
      <div className="mb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-4">
        <Select
          isClearable
          isSearchable={false}
          name="type"
          className="react-select"
          placeholder={t("PackagesReservations.selectType")}
          classNamePrefix="select"
          options={typeOptions}
          onChange={(selectedOption) => {
            setType(selectedOption ? selectedOption.value : null);
          }}
          value={typeOptions.find((option) => option.value === type) || null}
        />
      </div>
      <Card>
        <div className="p-4 flex flex-col md:flex-row md:items-center gap-4 md:gap-40 ">
          {/*  Search Input */}
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("PackagesReservations.searchPlaceholder")}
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
            ) : data?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  <div className="flex justify-center items-center h-[277px] text-muted-foreground">
                    {t("PackagesReservations.noData")}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data?.map((item) => (
                <TableRow key={item.id}>
                  {/* name */}
                  {/* <TableCell className="font-medium text-card-foreground/80">
                  {item.name}
                </TableCell> */}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <div className="pagination my-4">
          <CommonPagination
            pagination={pagination}
            page={page}
            setPage={setPage}
          />
        </div>
        <ToastContainer />
      </Card>
    </>
  );
}
