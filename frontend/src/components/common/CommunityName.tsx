import { useDemo } from "@/context/DemoContext";

export function CommunityName({ id }: { id: string }) {
  const { communities } = useDemo();
  return <>{communities.find((p) => p.id === id)?.name ?? id}</>;
}
