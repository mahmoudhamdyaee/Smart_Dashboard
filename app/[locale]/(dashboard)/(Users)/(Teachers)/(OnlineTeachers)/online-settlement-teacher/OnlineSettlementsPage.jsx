"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { CircularProgress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import PaginationSection from "./PaginationSection";

export default function OnlineSettlementsPage({ hook, session }) {
  const t = useTranslations();
  const [selectedDate, setSelectedDate] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [debouncedDate, setDebouncedDate] = useState("");
const [allopen,setallopen]=useState(false)
const [oneopen,setoneopen]=useState(false)
  const {
    settlements,
    fetchSettlementAccounts,
    settleAllAccounts,
    loading,
    settlementsPage,
    setSettlementsPage,
    settlementsPagination,
    settlementOptions,
    settleOneAccount,
  } = hook;

  const allowedRoles = ["super_admin"];
  const userHasAccess = session?.roles?.some((role) =>
    allowedRoles.includes(role.name)
  );

  // Debounced search for name
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Debounced search for date
  useEffect(() => {
    const timer = setTimeout(() => {
      if (selectedDate) {
        const formattedDate = format(selectedDate, "yyyy-MM-dd");
        setDebouncedDate(formattedDate);
      } else {
        setDebouncedDate("");
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [selectedDate]);

  // Reset page to 1 on search
  useEffect(() => {
    if (debouncedSearch !== "" || debouncedDate !== "") {
      setSettlementsPage(1);
    }
  }, [debouncedSearch, debouncedDate, setSettlementsPage]);

  useEffect(() => {
    fetchSettlementAccounts(settlementsPage, debouncedSearch, debouncedDate);
  }, [settlementsPage, debouncedSearch, debouncedDate]);

  return (
    <section className="py-6">
      {/* Title */}
      <div className="pb-6">
        <h2 className="text-2xl font-medium text-default-800">
          {t("settlements.title")}
        </h2>
      </div>

      {/* Percentages - Always visible */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between pb-6">
        <div>
          <div className="mt-2 space-y-1 text-sm text-muted-foreground">
            <p>
              {t("settlements.platformAccount")}:{" "}
              <span className="font-medium text-black">
                {settlementOptions?.percentage_55 || 0}
              </span>
            </p>
            <p>
              {t("settlements.academyAccount")}:{" "}
              <span className="font-medium text-black">
                {settlementOptions?.percentage_45 || 0}
              </span>
            </p>
          </div>
        </div>

        {/* Settle Button & Dialog - Restricted */}
        {userHasAccess && (
          <Dialog open={allopen} onOpenChange={setallopen}>
            <DialogTrigger asChild>
              <Button color="primary">{t("settlements.settleAll")}</Button>
            </DialogTrigger>
            <DialogContent>
              <h3 className="text-lg font-bold">
                {t("settlements.confirmTitle")}
              </h3>
              <p className="py-2">{t("settlements.confirmMessageAll")}</p>
              <div className="flex justify-end gap-4 pt-2">
                <Button variant="outline" onClick={()=>setallopen(false)}>{t("settlements.cancel")}</Button>
                <Button color="success" onClick={()=>settleAllAccounts(debouncedSearch,debouncedDate)}>
                  {t("settlements.confirm")}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Table - Always visible */}
      <Card>
        {/* Search Filters */}
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name Search */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                {t("settlements.filters.name")}
              </label>
              <Input
                type="text"
                placeholder={t("settlements.filters.searchByName")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>

            {/* Date Picker */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                {t("settlements.filters.date")}
              </label>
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
                      <span>{t("settlements.filters.selectDate")}</span>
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
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("settlements.table.date")}</TableHead>
              <TableHead>{t("settlements.table.time")}</TableHead>
              <TableHead>{t("settlements.table.hours")}</TableHead>
              <TableHead>{t("settlements.table.course")}</TableHead>
              <TableHead>{t("settlements.table.type")}</TableHead>
              <TableHead>{t("settlements.table.teacherName")}</TableHead>
              <TableHead>{t("settlements.table.userName")}</TableHead>
              <TableHead>{t("settlements.table.salary")}</TableHead>
              <TableHead>{t("settlements.table.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  <CircularProgress loading size="xs" className="w-6 h-6" />
                </TableCell>
              </TableRow>
            ) : settlements?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  <div className="flex justify-center items-center h-[200px] text-muted-foreground">
                    {t("settlements.noData")}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              settlements?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.date}</TableCell>
                  <TableCell>{item.start_time}</TableCell>
                  <TableCell>{item.hours}</TableCell>
                  <TableCell>{item.course}</TableCell>
                  <TableCell>{item.type}</TableCell>
                  <TableCell>{item.teacher}</TableCell>
                  <TableCell>{item.user}</TableCell>
                  <TableCell>${item.salary}</TableCell>
                  <TableCell>
                    <Dialog open={oneopen} onOpenChange={setoneopen}>
                      <DialogTrigger asChild>
                        <Button>{t("settlements.table.settle")}</Button>
                      </DialogTrigger>
                      <DialogContent dir="rtl">
                        <h3 className="text-lg font-bold">
                          {t("settlements.confirmTitle")}
                        </h3>
                        <p className="py-2">{t("settlements.confirmMessage")}</p>
                        <div className="flex justify-end gap-4 pt-2">
                          <Button onClick={()=>settleOneAccount(item.id,debouncedSearch,debouncedDate)}>
                            {t("settlements.confirm")}
                          </Button>
                          <Button variant="outline" onClick={()=>setoneopen(false)}>{t("settlements.cancel")}</Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <PaginationSection
        totalPages={settlementsPagination?.last_page}
        currentPage={settlementsPage}
        onPageChange={(val) => setSettlementsPage(val)}
      />
    </section>
  );
}
