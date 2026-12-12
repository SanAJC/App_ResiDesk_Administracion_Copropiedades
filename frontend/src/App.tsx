import { Toaster } from "@/components/ui/sonner";
import { DemoProvider } from "@/context/DemoContext";
import { AppRouter } from "@/router/AppRouter";

export default function App() {
  return (
    <DemoProvider>
      <AppRouter />
      <Toaster />
    </DemoProvider>
  );
}
