"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useSettlementBookingsHook } from "../../hooks/useSettlementBookings";
import TeacherBookingsTable from "../../components/TeacherBookingsTable";

export default function ActiveTeacherBookings({ id }) {
  const { loading, teacher, bookings, summary, fetchBookings } =
    useSettlementBookingsHook();
  const searchParams = useSearchParams();
  const month = searchParams.get("month");
  const type = searchParams.get("type");

  useEffect(() => {
    fetchBookings(id, false); // isArchive = false
  }, [id, month, type]);

  return (
    <TeacherBookingsTable
      loading={loading}
      teacher={teacher}
      bookings={bookings}
      summary={summary}
      isArchive={false}
    />
  );
}
