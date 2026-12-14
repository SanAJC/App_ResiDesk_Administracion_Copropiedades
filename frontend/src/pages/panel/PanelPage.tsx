import { useDemo } from "@/context/DemoContext";
import { PropertyBanner } from "./components/PropertyBanner";
import { ResumenPanel } from "./components/ResumenPanel";

export function PanelPage() {
  const { property } = useDemo();

  return (
    <>
      <PropertyBanner />
      {/* key: al cambiar de copropiedad no se muestran las cifras de la anterior */}
      <ResumenPanel
        key={property}
        copropiedadId={property === "all" ? undefined : Number(property)}
      />
    </>
  );
}
