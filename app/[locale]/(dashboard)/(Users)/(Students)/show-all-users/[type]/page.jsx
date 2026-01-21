import AllusersTypeTable from "./AllusersTypeTable";

export default async function UsersTypePage({ params }) {
  const { type } = await params;

  if (
    type !== "recorded" &&
    type !== "online" &&
    type !== "branch" &&
    type !== "home"
  )
    return null;
  return (
    <section className="py-6">
      <AllusersTypeTable type={type} /> 
    </section>
  );
}
