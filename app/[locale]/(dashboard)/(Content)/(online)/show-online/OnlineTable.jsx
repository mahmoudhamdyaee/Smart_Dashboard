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
import "react-toastify/dist/ReactToastify.css";
import { useOnlineHook } from "../hooks/useOnlineHook";
import { useEffect } from "react";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function OnlinePackagesTable() {
  const { data, loading, getData, EditData } = useOnlineHook();
  const t = useTranslations();
  const { can } = useCan();

  const columns = [
    { key: "Stage", label: t("Packages.table.stage") },
    { key: "Grade", label: t("Packages.table.grade") },
    { key: "Title", label: t("Packages.table.name") },
    { key: "Description", label: t("Packages.table.description") },
    { key: "GradeType", label: t("Packages.table.gradeType") },
    // { key: "Price", label: t("Packages.table.price") },
    // { key: "OfferPrice", label: t("Packages.table.offerPrice") },
    // { key: "Stage", label: t("Packages.table.stage") },
    // { key: "CoursesBooks", label: t("Packages.table.coursesBooks") },
    can(permissions.packagesOnlineBundle.update) && {
      key: "Action",
      label: t("Packages.table.action"),
    },
  ].filter(Boolean);

  const router = useRouter();

  useEffect(() => {
    getData();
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
          ) : (
            data?.map((item) => (
              <TableRow
                key={item.id}
                className={!item.is_active ? "bg-muted/40 opacity-60" : ""}
              >
                {/* Grade */}
                <TableCell className="font-medium text-card-foreground/80 relative">
                  <div
                    className={`w-1.5 h-1.5 rounded-full absolute top-1/2 start-1 -translate-y-1/2 ${
                      item.is_active ? "bg-green-500" : "bg-red-500"
                    }`}
                  ></div>
                  {item.grade}
                </TableCell>

                <TableCell className="font-medium text-card-foreground/80">
                  {item.stage}
                </TableCell>

                {/* Title */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.name_ar}
                </TableCell>

                {/* Description */}
                <TableCell style={{ maxWidth: "300px" }}>
                  <div
                    style={{
                      display: "-webkit-box",
                      WebkitLineClamp: "6",
                      WebkitBoxOrient: "vertical",
                      overflowY: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {item.description_ar}
                  </div>
                </TableCell>

                {/* Grade Type */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.grade_type?.toLowerCase() === "scientific"
                    ? t("Packages.table.scientific")
                    : item.grade_type?.toLowerCase() === "literary"
                      ? t("Packages.table.literary")
                      : ""}
                </TableCell>
                {/* Price */}
                {/* <TableCell className="font-medium text-card-foreground/80">
                  ${item.price}
                </TableCell> */}

                {/* Offer Price */}
                {/* <TableCell className="font-medium text-card-foreground/80">
                  ${item.offer_price}
                </TableCell> */}

                {/* Stage */}
                {/* <TableCell className="font-medium text-card-foreground/80">
                  {item.stage}
                </TableCell> */}

                {/* Courses and Books */}
                {/* <TableCell style={{ maxWidth: "300px" }}>
                  <div>
                    <strong>{t("Packages.table.courses")}:</strong>{" "}
                    {item?.courses.length > 0
                      ? item.courses.map((course) => course.name).join(", ")
                      : t("Packages.table.none")}
                  </div>
                  <div>
                    <strong>{t("Packages.table.books")}:</strong>{" "}
                    {item?.books.length > 0
                      ? item.books.map((book) => book.name).join(", ")
                      : t("Packages.table.none")}
                  </div>
                </TableCell> */}

                {/* Actions */}
                <Can permission={permissions.packagesOnlineBundle.update}>
                  <TableCell className="ltr:pr-5 rtl:pl-5">
                    {/* {deletingId === item.id ? (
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
                     
                    )} */}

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
                          {t("Packages.table.ActionCenter.title")}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => {
                            const localizedGradeType =
                              (item.grade_id === 11 || item.grade_id === 12) &&
                              !item.grade_type
                                ? t("Packages.table.scientific")
                                : item.grade_type?.toLowerCase() === "literary"
                                  ? t("Packages.table.literary")
                                  : "";

                            router.push(
                              `edit-online/${item.id}?grade=${item?.grade}&package=${item?.name_ar}&gradeType=${localizedGradeType}`,
                            );
                          }}
                        >
                          <Icon
                            icon="heroicons:pencil"
                            className="h-4 w-4 mx-2"
                          />
                          {t("Packages.table.ActionCenter.edit")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={async () => {
                            await EditData(item.id, {
                              name_ar: item.name_ar,
                              name_en: item.name_en,
                              description_ar: item.description_ar,
                              description_en: item.description_en,
                              price: item.price,
                              offer_price: item.offer_price,
                              courses: item.courses.map((course) => course.id),
                              books: item.books.map((book) => book.id),
                              is_active: item.is_active ? 0 : 1,
                            });
                            await getData();
                          }}
                        >
                          <Icon
                            icon="heroicons:power"
                            className="size-3.5 mx-2"
                          />
                          {item.is_active
                            ? t("Packages.table.ActionCenter.deactivate")
                            : t("Packages.table.ActionCenter.activate")}
                        </DropdownMenuItem>

                        {/* <DropdownMenuItem onClick={() => deleteData(item.id)}>
                          <Icon icon="heroicons:trash" className="h-4 w-4 mx-2" />
                          {t("Packages.table.ActionCenter.delete")}
                        </DropdownMenuItem> */}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </Can>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <ToastContainer />
    </Card>
  );
}
