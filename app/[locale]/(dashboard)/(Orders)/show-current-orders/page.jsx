"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Modal from "react-modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Pagination from "@mui/material/Pagination";
import { CircularProgress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@iconify/react";
import Select from "react-select";
import { useForm, Controller } from "react-hook-form";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";
import toast from "react-hot-toast";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


export default function CurrentOrdersTable() {
  const { canAny } = useCan();
  const [data, setData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const t = useTranslations();
  const locale = t("locale");
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [loadingAgents, setLoadingAgents] = useState(false);
  const [agentsOptions, setAgentsOptions] = useState([]);
  const [totalBooksPrice, setTotalBooksPrice] = useState(null);

  // Search States
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const token = localStorage.getItem("token");

  // React Hook Form
  const {
    formState: { errors },
    control,
  } = useForm();

  // Store the entire order object here
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const appElement = document.getElementById("__next");
      if (appElement) {
        Modal.setAppElement(appElement);
      }
    }
  }, []);

  // fetch data
  const fetchData = async (mandubId = null, page = 1) => {
    setLoading(true);

    try {
      let url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/getmandubOrders/current?page=${page}&search=${debouncedSearch}`;
      if (mandubId) {
        url += `&mandub_id=${mandubId}`;
      }

      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "Accept-Language": locale,
        },
      });

      const result = await res.json();
      setData(result.data || []);
      setTotalPages(result.meta?.last_page || 1);
      setCurrentPage(result.meta?.current_page || 1);
      setTotalBooksPrice(result?.total_books_price);
    } catch (error) {
      console.error("Error fetching data:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/cancelOrder/${selectedItem}/cancel`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const result = await res.json();
      if (res.ok) {
        setData(data.filter((item) => item.id !== selectedItem));
        closeModal();
        toast.success(result?.message || "تم الغاء الطلب بنجاح");
      }
    } catch (error) {
      console.error("Failed to delete order", error);
    }
  };

  // FETCH AGENTS
  const fetchAgents = async () => {
    try {
      setLoadingAgents(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/mandub/select`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) throw new Error("Failed to fetch agents");

      const response = await res.json();
      setAgentsOptions(response.data);
    } catch (error) {
      console.error("Error fetching agents:", error);
    } finally {
      setLoadingAgents(false);
    }
  };

  const openModal = (id) => {
    setSelectedItem(id);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedItem(null);
    setIsModalOpen(false);
  };

  useEffect(() => {
    fetchAgents();
    fetchData();
  }, []);

  useEffect(() => {
    fetchData(selectedAgent?.value);
  }, [selectedAgent, debouncedSearch]);

  // Handle agent change
  const handleAgentChange = (selected) => {
    setSelectedAgent(selected);
    setCurrentPage(1);
    fetchData(selected?.value, 1);
  };

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
    fetchData(selectedAgent?.value, value);
  };

  //  debouncedSearch
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // reset page to 1 on search
  useEffect(() => {
    setCurrentPage(1);
    fetchData(selectedAgent?.value, 1);
  }, [debouncedSearch]);

  const columns = [
    { key: "Name", label: t("Orders.current.table.name") },
    { key: "MandubName", label: t("Orders.current.table.mandubName") },
    { key: "OrderType", label: t("Orders.current.table.orderType") },
    { key: "City", label: t("Orders.current.table.city") },
    { key: "Phone", label: t("Orders.current.table.phone") },
    { key: "TotalPrice", label: t("Orders.current.table.total_price") },
    { key: "PaymentStatus", label: t("Orders.current.table.payment_status") },
    // { key: "date", label: t("Orders.current.table.date") },
    // { key: "Time", label: t("Orders.current.table.time") },
    { key: "Source", label: t("Orders.details.source") },
    { key: "Details", label: t("Orders.new.details") },
    canAny([permissions.orderBooks.cancel]) && {
      key: "Action",
      label: t("Orders.current.table.action"),
    },
  ].filter(Boolean);

  // Pass the entire order object to the modal
  const openDetailsModal = (order) => {
    setSelectedOrderDetails(order);
    setIsDetailsModalOpen(true);
  };

  const closeDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setSelectedOrderDetails(null);
  };

  const isPaidOrder = (item) => {
    return (
      item?.is_paid === true ||
      item?.is_paid === 1 ||
      item?.is_paid === "1" ||
      item?.is_paid === "true"
    );
  };

  const getPaymentStatusBgColor = (isPaid) => {
    return isPaid
      ? "bg-green-200 text-green-800 dark:bg-green-900/40 dark:text-green-300"
      : "bg-red-200 text-red-800 dark:bg-red-900/40 dark:text-red-300";
  };

  // temporary solution
  const getOrderTypeBgColor = (custom_from) => {
    const normalizedType = custom_from.toLowerCase().trim();
    switch (normalizedType) {
      case "student":
        return "bg-blue-200 text-blue-800";
      case "admin":
        return "bg-green-200 text-green-800";
      case "mandub":
        return "bg-yellow-200 text-yellow-800";
      case "guest":
        return "bg-purple-200 text-purple-800";
      default:
        return "bg-blue-200 text-blue-800";
    }
  };

  return (
    <>
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("Orders.current.title")}
      </div>
      <Card>
        {/* Agent Select */}
        <div className="flex flex-row justify-between">
          <div className="col-span-2 p-[10px] w-[50%]">
            <Controller
              name="mandub_id"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  options={agentsOptions}
                  isDisabled={loadingAgents}
                  className="react-select"
                  classNamePrefix="select"
                  isSearchable={true}
                  onChange={(val) => {
                    field.onChange(val);
                    handleAgentChange(val);
                  }}
                />
              )}
            />
          </div>
          <p className="flex items-center justify-center text-foreground px-[10px]">
            {t("Orders.booksTotalPrice")} : {totalBooksPrice}
          </p>
        </div>
        {/*  Search Input */}
        <div className="p-4">
          <label
            htmlFor="search"
            className="block text-sm font-medium text-gray-700"
          >
            {t("Orders.student.searchLabel")}{" "}
          </label>
          <input
            id="search"
            dir="rtl"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("Orders.student.searchPlaceholder")}
            className="w-full p-2 border rounded outline-none mt-1"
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
            ) : data?.length > 0 ? (
              data.map((req) => (
                <TableRow key={req.id}>
                  <TableCell className="font-medium">{req.name}</TableCell>
                  <TableCell className="font-medium">
                    {req.mandub_name}
                  </TableCell>
                  <TableCell
                    className={`font-medium ${getOrderTypeBgColor(
                      req.custom_from &&
                        req.custom_from.toLowerCase() !== "unknown"
                        ? req.custom_from
                        : "student",
                    )}`}
                  >
                    {t(
                      `Orders.customFrom.${
                        req.custom_from &&
                        req.custom_from.toLowerCase() !== "unknown"
                          ? req.custom_from.toLowerCase()
                          : "student"
                      }`,
                    )}
                  </TableCell>
                  <TableCell>{req.city || "-"}</TableCell>
                  <TableCell>{req.phone || "-"}</TableCell>
                  <TableCell>{req.total_price || "-"}</TableCell>
                  <TableCell
                    className={`font-medium text-center ${getPaymentStatusBgColor(
                      isPaidOrder(req),
                    )}`}
                  >
                    {isPaidOrder(req)
                      ? t("Orders.current.table.paid")
                      : t("Orders.current.table.unpaid")}
                  </TableCell>
                  <TableCell>
                    {req.details?.[0]?.book_data?.[0]?.source
                      ? t(
                          `Orders.source.${req.details[0].book_data[0].source
                            .toLowerCase()
                            .replace(/\s+/g, "")}`,
                        )
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <Button
                      className="w-full"
                      onClick={() => openDetailsModal(req)}
                    >
                      {t("Orders.new.details")}
                    </Button>
                  </TableCell>
                  <Can permission={permissions.orderBooks.cancel}>
                    <TableCell className="ltr:pr-5 rtl:pl-5">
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
                            {t("Orders.current.table.ActionCenter.title")}
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <Can permission={permissions.orderBooks.cancel}>
                            <DropdownMenuItem onClick={() => openModal(req.id)}>
                              <Icon
                                icon="heroicons:trash"
                                className="h-4 w-4 mx-2"
                              />
                              {t("Orders.table.cancel")}
                            </DropdownMenuItem>
                          </Can>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </Can>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="text-center text-gray-500 font-medium"
                >
                  {t("Orders.current.table.no-data-available")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div
            dir="ltr"
            className="flex justify-center mt-6 p-3 bg-card rounded-md"
          >
            <Pagination
              count={totalPages}
              page={currentPage}
              onChange={handlePageChange}
              sx={{
                "& .MuiButtonBase-root.Mui-selected": {
                  backgroundColor: "#2563eb",
                  color: "#fff",
                },
                "& .MuiButtonBase-root": {
                  backgroundColor: "#2563eb7f",
                  color: "#fff",
                },
              }}
            />
          </div>
        )}

        {/* Details Modal */}
        <Modal
          isOpen={isDetailsModalOpen}
          onRequestClose={closeDetailsModal}
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 "
          overlayClassName="bg-black bg-opacity-50 inset-0 fixed"
        >
          <div
            dir="rtl"
            className="bg-white p-6 rounded-lg shadow-lg w-full md:w-[50%] mx-4 h-[80vh] flex flex-col justify-between"
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              {t("Orders.new.details")}
            </h2>

            {/* Order Information */}
            <div className="p-2 text-sm text-gray-700 border  rounded-lg bg-gray-100">
              <div className="grid grid-cols-3 gap-1">
                <p className="text-md font-semibold">
                  {t("Orders.details.studentName")}:{" "}
                  <span className="font-normal">
                    {selectedOrderDetails?.name || "-"}
                  </span>
                </p>
                <p className="text-md font-semibold">
                  {t("Orders.details.phone")}:{" "}
                  <span className="font-normal">
                    {selectedOrderDetails?.phone || "-"}
                  </span>
                </p>
                <p className="text-md font-semibold">
                  {t("Orders.details.city")}:{" "}
                  <span className="font-normal">
                    {selectedOrderDetails?.city || "-"}
                  </span>
                </p>
                <p className="text-md font-semibold">
                  {t("Orders.details.date")}:{" "}
                  <span className="font-normal">
                    {selectedOrderDetails?.date || "-"}
                  </span>
                </p>
                <p className="text-md font-semibold">
                  {t("Orders.details.time")}:{" "}
                  <span className="font-normal">
                    {selectedOrderDetails?.time || "-"}
                  </span>
                </p>
                <p className="text-md font-semibold">
                  {t("Orders.current.table.payment_status")}:{" "}
                  <span
                    className={`font-semibold px-2 py-0.5 rounded text-xs ${getPaymentStatusBgColor(
                      isPaidOrder(selectedOrderDetails),
                    )}`}
                  >
                    {isPaidOrder(selectedOrderDetails)
                      ? t("Orders.current.table.paid")
                      : t("Orders.current.table.unpaid")}
                  </span>
                </p>
              </div>
            </div>

            {/* Order Details */}
            <div className="p-3 mt-3 border rounded-lg bg-gray-50 overflow-y-auto h-auto">
              {/* <div className="flex flex-wrap"> */}
              {selectedOrderDetails?.details?.length > 0 ? (
                <ul className="flex flex-wrap gap-1">
                  {selectedOrderDetails.details.map((detail, index) => (
                    <li
                      key={index}
                      className="p-3 bg-white border border-gray-300 rounded-md shadow-sm"
                    >
                      <p className="font-bold text-md text-gray-900">
                        {detail.book_grade}
                      </p>
                      <ul className="mt-1 space-y-1">
                        {detail.book_data.map((book, idx) => {
                          return (
                            <li
                              key={idx}
                              className="flex justify-between gap-[5px] bg-gray-100 p-2 rounded-md"
                            >
                              <span className="text-gray-900 text-sm">
                                {t("locale") === "en"
                                  ? book.book_name
                                      .split(" ")
                                      .slice(
                                        0,
                                        book.book_name
                                          .split(" ")
                                          .indexOf("Book"),
                                      )
                                      .join(" ")
                                  : book.book_name
                                      .split(" ")
                                      .slice(
                                        book.book_name
                                          .split(" ")
                                          .indexOf("مذكرة") + 1,
                                      )
                                      .join(" ")}
                              </span>
                              <span className="text-gray-600 text-xs flex items-center justify-center">
                                {t("Orders.details.quantity")}: {book.quantity}
                              </span>
                              {/* <span className="text-gray-600 text-xs flex items-center justify-center">
                                {t("Orders.details.source")}:{" "}
                                {t(
                                  `Orders.source.${book.source
                                    .toLowerCase()
                                    .replace(/\s+/g, "")}`
                                )}
                              </span> */}
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-center text-gray-500 text-sm">
                  {t("Orders.details.noDetails")}
                </p>
              )}
              {/* </div> */}
            </div>

            {/* Total Price */}
            {selectedOrderDetails?.total_price !== null &&
              selectedOrderDetails?.total_price !== undefined && (
                <div className="mt-3 flex flex-col justify-start gap-3 p-3 border border-gray-300 rounded-lg bg-gray-50">
                  <div className="flex justify-start gap-1">
                    <h3 className="text-md font-semibold text-gray-800 text-right">
                      {t("Orders.details.totalPrice")} :
                    </h3>
                    <p className="text-gray-600 text-sm text-right">
                      {selectedOrderDetails.total_price}
                    </p>
                  </div>
                  <div className="flex justify-start gap-1">
                    <h3 className="text-md font-semibold text-gray-800 text-right">
                      {t("Orders.details.address")} :
                    </h3>
                    <p className="text-gray-600 text-sm text-right">
                      {selectedOrderDetails.address
                        ? selectedOrderDetails.address
                        : "-"}
                    </p>
                  </div>
                </div>
              )}

            {/* Close Button */}
            <div className="flex justify-center mt-4">
              <Button
                color="secondary"
                onClick={closeDetailsModal}
                className="w-1/3 py-2 text-md"
              >
                {t("Orders.details.close")}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Modal */}
        <Modal
          isOpen={isModalOpen}
          onRequestClose={closeModal}
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50"
          overlayClassName="bg-black bg-opacity-50 inset-0 fixed"
        >
          <div className="bg-card p-6 rounded-lg shadow-lg text-center">
            <h2 className="text-xl font-semibold mb-4">
              {t("Orders.current.table.modal.title")}
            </h2>
            <p>{t("Orders.current.table.modal.message")}</p>
            <div className="flex justify-center mt-4">
              <Can permission={permissions.orderBooks.cancel}>
                <Button color="destructive" onClick={handleDelete}>
                  {t("Orders.current.table.modal.yes")}
                </Button>
              </Can>
              <Button color="secondary" onClick={closeModal}>
                {t("Orders.current.table.modal.no")}
              </Button>
            </div>
          </div>
        </Modal>
      </Card>
      <ToastContainer/>
    </>
  );
}
