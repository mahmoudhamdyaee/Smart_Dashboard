import ArchivedTeacherBookings from "./ArchivedTeacherBookings";

export default async function Page({ params }) {
  const { id } = await params;
  return <ArchivedTeacherBookings id={id} />;
}
