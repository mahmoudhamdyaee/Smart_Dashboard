"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useSettlementBookingsHook } from "../../hooks/useSettlementBookings";
import TeacherBookingsTable from "../../components/TeacherBookingsTable";

export default function ArchivedTeacherBookings({ id }) {
  const { loading, data, fetchBookings } = useSettlementBookingsHook();
  const searchParams = useSearchParams();
  const month = searchParams.get("month") || "";

  useEffect(() => {
    fetchBookings(id, true, month); // isArchive = true
  }, [id, month]);

  return (
    <TeacherBookingsTable loading={loading} data={data} isArchive={true} />
  );
}
