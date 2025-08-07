// ClientSettlements.jsx
"use client";

import { useOnlineTeachersHook } from "../hooks/useOnlineTeachersHook";
import OnlineSettlementsPage from "./OnlineSettlementsPage";

export default function ClientSettlements({ session }) {
  const hook = useOnlineTeachersHook();

  return <OnlineSettlementsPage hook={hook} session={session} />;
}
