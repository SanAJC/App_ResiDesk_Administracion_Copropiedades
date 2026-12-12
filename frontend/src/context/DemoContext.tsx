import { createContext, useContext, useState, type ReactNode } from "react";
import { properties } from "@/lib/residesk";
import { initialBookings, initialRequests } from "./demo-data";

function useDemoState() {
  const [property, setProperty] = useState("all");
  const [communities, setCommunities] = useState(properties);
  const [bookings, setBookings] = useState(initialBookings);
  const [requests, setRequests] = useState(initialRequests);
  return {
    property,
    setProperty,
    communities,
    setCommunities,
    bookings,
    setBookings,
    requests,
    setRequests,
  };
}
const DemoContext = createContext<ReturnType<typeof useDemoState> | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  return <DemoContext.Provider value={useDemoState()}>{children}</DemoContext.Provider>;
}
export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("DemoProvider required");
  return context;
}
