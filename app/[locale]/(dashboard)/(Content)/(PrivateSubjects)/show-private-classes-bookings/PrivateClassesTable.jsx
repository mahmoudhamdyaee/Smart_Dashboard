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
import { useState } from "react";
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
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/useDebounce";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function PrivateClassesTable() {
  const { canAny } = useCan();
  const { data, loading, getData, pagination, deletingId, deleteData, toggleStatus } =
    usePrivateClassesHook();
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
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
    canAny([
      permissions.privateCourses.update,
      permissions.privateCourses.delete,
    ]) && { key: "actions", label: t("PrivateClasses.table.actions") },
  ].filter(Boolean);

  const debouncedSearch = useDebounce(searchQuery, 500);

  
  // reset page to 1 on search
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, startDate, endDate]);

  useEffect(() => {
    const formattedStartDate = startDate ? format(startDate, "yyyy-MM-dd") : null;
    const formattedEndDate = endDate ? format(endDate, "yyyy-MM-dd") : null;
    getData(debouncedSearch, page, formattedStartDate, formattedEndDate, "pending");
  }, [debouncedSearch, page, startDate, endDate]);
  return (
    <Card>
      {/*  Search Input */}
      <div className="p-4 flex flex-col md:flex-row md:items-center gap-4 md:gap-40 ">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("PrivateClasses.searchPlaceholder")}
          className="w-full p-2 border rounded outline-none"
        />
        <div className="flex flex-col sm:flex-row items-center gap-2 ">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal min-w-[200px]",
                !startDate && "text-muted-foreground",
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {startDate ? (
                format(startDate, "PPP")
              ) : (
                <span>{t("PrivateClasses.table.startDate")}</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={startDate} onSelect={setStartDate} />
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal min-w-[200px]",
                !endDate && "text-muted-foreground",
              )}
              >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {endDate ? (
                format(endDate, "PPP")
              ) : (
                <span>{t("PrivateClasses.table.endDate")}</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={endDate} onSelect={setEndDate} />
          </PopoverContent>
        </Popover>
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
                {/* Actions */}
                <Can
                  any={[
                    permissions.privateCourses.update,
                    permissions.privateCourses.delete,
                  ]}
                >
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
                            {t("PrivateClasses.table.actionCenter.title")}
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                            
                          <Can permission={permissions.privateCourses.update}>
                            <DropdownMenuItem onClick={() => toggleStatus(item.id, "approved")}>
                              <Icon
                                icon="heroicons:check"
                                className="h-4 w-4 mx-2"
                              />
                              {t("PrivateClasses.table.actionCenter.approve")}
                            </DropdownMenuItem>
                          </Can>
                          
                          <Can permission={permissions.privateCourses.delete}>
                            <DropdownMenuItem onClick={() => deleteData(item.id)}>
                              <Icon
                                icon="heroicons:trash"
                                className="h-4 w-4 mx-2"
                              />
                              {t("PrivateClasses.table.actionCenter.delete")}
                            </DropdownMenuItem>
                          </Can>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                </Can>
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
  );
}
