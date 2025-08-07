// GetSettlements.jsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth"; // adjust the path if needed
import ClientSettlements from "./ClientSettlements";

export default async function GetSettlements() {
  const session = await getServerSession(authOptions);

  return <ClientSettlements session={session} />;
}
