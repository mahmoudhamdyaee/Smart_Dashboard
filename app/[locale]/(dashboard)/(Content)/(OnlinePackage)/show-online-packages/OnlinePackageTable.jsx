"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useGetAllOnlinePackage } from "../hooks/useOnlinePackage";
import CommonPagination from "@/components/CommonPagination";
import { useEffect, useState } from "react";
import Select from "react-select";
import { useDebounce } from "@/hooks/useDebounce";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";

export default function OnlinePackageTable() {
  const { data, loading, deleteData, deletingId, pagination, getData } =
    useGetAllOnlinePackage();
  const t = useTranslations();
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeValue, setTypeValue] = useState(null);
  // const [isDetailsOpen, setIsDetailsOpen] = useState(false);

const debouncedSearch = useDebounce(searchQuery, 500);

  // Reset page to 1 on search
  useEffect(() => {
    if (debouncedSearch !== "" || typeValue !== null) {
      setPage(1);
    }
  }, [debouncedSearch, typeValue]);

  useEffect(() => {
    getData(debouncedSearch, page, typeValue);
  }, [debouncedSearch, page, typeValue]);

  // const handleOpenDetails = (item) => {
  //   setSelectedItem(item);
  //   setIsDetailsOpen(true);
  // };

  const columns = [
    { key: "name", label: t("OnlinePackage.table.packageName") },
    { key: "type", label: t("OnlinePackage.table.type") },
    { key: "price", label: t("OnlinePackage.table.price") },
    {
      key: "price_after_discount",
      label: t("OnlinePackage.table.priceAfterDiscount"),
    },
    { key: "week_day", label: t("OnlinePackage.table.weekDay") },
    { key: "from_time", label: t("OnlinePackage.table.fromTime") },
    { key: "to_time", label: t("OnlinePackage.table.toTime") },
    { key: "course_name", label: t("OnlinePackage.table.courseName") },
    { key: "grade_name", label: t("OnlinePackage.table.gradeName") },
    // { key: "stage_name", label: t("OnlinePackage.table.stageName") },
    // { key: "term_name", label: t("OnlinePackage.table.termName") },
    {
      key: "number_of_sessions",
      label: t("OnlinePackage.table.numberOfSessions"),
    },
    { key: "action", label: t("OnlinePackage.table.action") },
  ];

  const typeOptions = [
    { value: "single", label: t("Packages.options.single") },
    { value: "multiple", label: t("Packages.options.multiple") },
  ];
  return (
    <Card>
      <div className="p-4 flex justify-between items-center gap-4">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("OnlinePackage.searchPlaceholder")}
          className="flex-1 p-2 border rounded outline-none"
        />
        <div className="w-60 sm:w-100">

        <Select
          isClearable
          isSearchable={false}
          name="type"
          className="react-select"
          classNamePrefix="select"
          placeholder={t("OnlinePackage.type")}
          options={typeOptions}
          onChange={(selectedOption) => {
            setTypeValue(selectedOption ? selectedOption.value : null);
          }}
          value={
            typeOptions.find((option) => option.value === typeValue) || null
          }
          />
          </div>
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
                <div className="flex justify-center items-center h-[277px]">
                  <span>{t("OnlinePackage.noData")}</span>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            data?.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.name}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.type}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.price}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.price_after_discount}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.week_day}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.from_time}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.to_time}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.course_name}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.grade_name}
                </TableCell>
                {/* <TableCell className="font-medium text-card-foreground/80">
                  {item.stage_name}
                </TableCell> */}
                {/* <TableCell className="font-medium text-card-foreground/80">
                  {item.term_name}
                </TableCell> */}
                <TableCell className="font-medium text-card-foreground/80 text-center">
                  {item.number_of_sessions}
                </TableCell>

                <TableCell className="ltr:pr-5 rtl:pl-5">
                  {deletingId === item.id ? (
                    <div>
                      <CircularProgress
                        value="50"
                        color="primary"
                        loading
                        size="xs"
                        className="w-8 h-8"
                      />
                    </div>
                  ) : (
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
                          {t("OnlinePackage.table.ActionCenter.title")}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />

                        {/* <DropdownMenuItem
                          onClick={() => handleOpenDetails(item)}
                        >
                          <Icon icon="heroicons:eye" className="h-4 w-4 mx-2" />
                          {t("OnlinePackage.table.ActionCenter.view")}
                        </DropdownMenuItem> */}

                        <DropdownMenuItem
                          onClick={() =>
                            router.push(`edit-online-package/${item.id}`)
                          }
                        >
                          <Icon
                            icon="heroicons:pencil"
                            className="h-4 w-4 mx-2"
                          />
                          {t("OnlinePackage.table.ActionCenter.edit")}
                        </DropdownMenuItem>

                        <DropdownMenuItem onClick={() => deleteData(item.id)}>
                          <Icon
                            icon="heroicons:trash"
                            className="h-4 w-4 mx-2"
                          />
                          {t("OnlinePackage.table.ActionCenter.delete")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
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

      {/* <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("OnlinePackage.dialog.detailsTitle")}</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <DetailItem
                label={t("OnlinePackage.table.packageName")}
                value={selectedItem.name}
              />
              <DetailItem
                label={t("OnlinePackage.table.type")}
                value={selectedItem.type}
              />
              <DetailItem
                label={t("OnlinePackage.table.price")}
                value={selectedItem.price}
              />
              <DetailItem
                label={t("OnlinePackage.table.priceAfterDiscount")}
                value={selectedItem.price_after_discount}
              />
              <DetailItem
                label={t("OnlinePackage.table.weekDay")}
                value={selectedItem.week_day}
              />
              <DetailItem
                label={t("OnlinePackage.table.fromTime")}
                value={selectedItem.from_time}
              />
              <DetailItem
                label={t("OnlinePackage.table.toTime")}
                value={selectedItem.to_time}
              />
              <DetailItem
                label={t("OnlinePackage.table.courseName")}
                value={selectedItem.course_name}
              />
              <DetailItem
                label={t("OnlinePackage.table.gradeName")}
                value={selectedItem.grade_name}
              />
              <DetailItem
                label={t("OnlinePackage.table.stageName")}
                value={selectedItem.stage_name}
              />
              <DetailItem
                label={t("OnlinePackage.table.termName")}
                value={selectedItem.term_name}
              />
              <DetailItem
                label={t("OnlinePackage.table.numberOfSessions")}
                value={selectedItem.number_of_sessions}
              />
              <DetailItem
                label={t("OnlinePackage.table.specialty")}
                value={selectedItem.specialty}
              />
              <div className="col-span-2">
                <DetailItem
                  label={t("OnlinePackage.table.description")}
                  value={selectedItem.description}
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog> */}

      <ToastContainer />
    </Card>
  );
}

// function DetailItem({ label, value }) {
//   return (
//     <div className="flex flex-col gap-1">
//       <span className="text-sm font-semibold text-muted-foreground">
//         {label}
//       </span>
//       <span className="text-base text-card-foreground">{value || "---"}</span>
//     </div>
//   );
// }
