import { AvisoCookies } from "@/components/common/AvisoCookies";
import { Toaster } from "@/components/ui/sonner";
import { DemoProvider } from "@/context/DemoContext";
import { SesionProvider } from "@/context/SesionContext";
import { AppRouter } from "@/router/AppRouter";

export default function App() {
  return (
    <SesionProvider>
      <DemoProvider>
        <AppRouter />
        <Toaster />
        <AvisoCookies />
      </DemoProvider>
    </SesionProvider>
  );
}
