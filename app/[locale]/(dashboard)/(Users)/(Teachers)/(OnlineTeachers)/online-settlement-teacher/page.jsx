"use client";
import { useOnlineTeachersHook } from "../hooks/useOnlineTeachersHook";
import OnlineSettlementsPage from "./OnlineSettlementsPage";

export default function GetSettlements() {
  const hook = useOnlineTeachersHook();

  return <OnlineSettlementsPage hook={hook} />;
}
