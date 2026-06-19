"use client";

import { useEffect } from "react";
import { useSettlementBookingsHook } from "../../hooks/useSettlementBookings";
import TeacherBookingsTable from "../../components/TeacherBookingsTable";

export default function ActiveTeacherBookings({ id }) {
  const { loading, teacher, bookings, fetchBookings } =
    useSettlementBookingsHook();

  useEffect(() => {
    fetchBookings(id, false); // isArchive = false
  }, [id]);

  return (
    <TeacherBookingsTable
      loading={loading}
      teacher={teacher}
      bookings={bookings}
    />
  );
}
