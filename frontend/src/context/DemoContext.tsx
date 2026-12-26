import { createContext, useContext, useState, type ReactNode } from "react";

// Copropiedad elegida en el filtro de administración: "all" o su id
function useDemoState() {
  const [property, setProperty] = useState("all");
  return { property, setProperty };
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
