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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useState, useEffect } from "react";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function AgentsTable({ agentsHook }) {
  const { canAny } = useCan();
  const { data, deleteData, loading, deletingId, getData, page, setPage } =
    agentsHook;
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);

  const t = useTranslations();
  const locale = useLocale();

  const handleDeleteConfirmed = async (id) => {
    await deleteData(id);
    setIsDeleteDialogOpen(false);
    setDeletedData(null);
  };

  const columns = [
    {
      key: "Image",
      label: t("Agents.table.image"),
    },
    {
      key: "Name",
      label: t("Agents.table.name"),
    },
    {
      key: "Email",
      label: t("Agents.table.email"),
    },
    {
      key: "Phone",
      label: t("Agents.table.phone"),
    },
    {
      key: "Cities",
      label: t("Agents.table.cities"),
    },
    canAny([permissions.mandubs.update, permissions.mandubs.delete]) && {
      key: "action",
      label: t("Agents.table.action"),
    },
  ].filter(Boolean);

  const router = useRouter();

  //  debouncedSearch
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // reset page to 1 on search
  useEffect(() => {
    if (debouncedSearch !== "") {
      setPage(1);
    }
  }, [debouncedSearch, setPage]);

  useEffect(() => {
    getData(locale, debouncedSearch, page);
  }, [locale, debouncedSearch, page]);

  return (
    <>
      <Card>
      {/*  Search Input */}
      <div className="p-4">
        <input
          dir="rtl"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("Agents.table.searchPlaceholder")}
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
          ) : (
            data?.map((item) => (
              <TableRow key={item.id}>
                {/* Image */}
                <TableCell className="font-medium text-card-foreground/80">
                  <Avatar>
                    <AvatarImage
                      src={item.image || "/images/placeholder.jpg"}
                    />
                    <AvatarFallback>
                      <img src="/images/placeholder.jpg" alt="Placeholder" />
                    </AvatarFallback>
                  </Avatar>
                </TableCell>

                {/* Name */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.name}
                </TableCell>

                {/* Email */}
                <TableCell className="text-card-foreground/80">
                  {item.email}
                </TableCell>

                {/* Phone */}
                <TableCell className="text-card-foreground/80">
                  {item.phone}
                </TableCell>

                {/* Cities */}
                <TableCell style={{ maxWidth: "300px", position: "relative" }}>
                  <div className="relative group cursor-pointer">
                    {/* Truncated City List */}
                    <div
                      style={{
                        display: "-webkit-box",
                        WebkitLineClamp: "1",
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.cities
                        .slice(0, 3)
                        .map((city) => city.name)
                        .join(", ")}
                      {item.cities.length > 3 && " ..."}
                    </div>

                    {/* Tooltip: Full List of Cities on Hover  */}
                    <div
                      className="absolute left-0 z-50 hidden w-max max-w-[300px] bg-gray-800 text-white text-xs rounded-md px-3 py-2 shadow-lg group-hover:flex"
                      style={{
                        bottom: "100%",
                        marginBottom: "5px",
                        whiteSpace: "normal",
                        wordWrap: "break-word",
                      }}
                    >
                      {item.cities.map((city) => city.name).join(", ")}
                    </div>
                  </div>
                </TableCell>

                {/* Actions */}
                <Can any={[permissions.mandubs.update, permissions.mandubs.delete]}>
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
                            {t("Agents.table.ActionCenter.title")}
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <Can permission={permissions.mandubs.update}>
                            <DropdownMenuItem
                              onClick={() => router.push(`edit-agent/${item.id}`)}
                            >
                              <Icon
                                icon="heroicons:pencil"
                                className="h-4 w-4 mx-2"
                              />
                              {t("Agents.table.ActionCenter.edit")}
                            </DropdownMenuItem>
                          </Can>
                          <Can permission={permissions.mandubs.delete}>
                            <DropdownMenuItem
                              onClick={() => {
                                setDeletedData(item);
                                setIsDeleteDialogOpen(true);
                              }}
                            >
                              <Icon
                                icon="heroicons:trash"
                                className="h-4 w-4 mx-2"
                              />
                              {t("Agents.table.ActionCenter.delete")}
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
      <ToastContainer />
    </Card>

    <DeleteConfirmationDialog
      open={isDeleteDialogOpen}
      onClose={() => {
        setIsDeleteDialogOpen(false);
        setDeletedData(null);
      }}
      onConfirm={() => handleDeleteConfirmed(deletedData?.id)}
      title={t("Agents.DeleteConfirmationDialog.title")}
      description={t("Agents.DeleteConfirmationDialog.description", { name: deletedData?.name })}
      cancelText={t("Agents.DeleteConfirmationDialog.cancelButtonText")}
      actionText={t("Agents.DeleteConfirmationDialog.confirmButtonText")}
      loadingText={t("Agents.DeleteConfirmationDialog.loadingText")}
      defaultToast={false}
      dir={locale === "ar" ? "rtl" : "ltr"}
    />
  </>
  );
}
