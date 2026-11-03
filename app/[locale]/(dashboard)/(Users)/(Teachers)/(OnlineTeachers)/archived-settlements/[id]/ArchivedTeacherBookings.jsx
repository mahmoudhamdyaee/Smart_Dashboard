"use client";

import { useEffect } from "react";
import { useSettlementBookingsHook } from "../../hooks/useSettlementBookings";
import TeacherBookingsTable from "../../components/TeacherBookingsTable";

export default function ArchivedTeacherBookings({ id }) {
  const { loading, teacher, bookings, summary, fetchBookings } =
    useSettlementBookingsHook();

  useEffect(() => {
    fetchBookings(id, true); // isArchive = true
  }, [id]);

  return (
    <TeacherBookingsTable
      loading={loading}
      teacher={teacher}
      bookings={bookings}
      summary={summary}
      isArchive={true}
    />
  );
}
