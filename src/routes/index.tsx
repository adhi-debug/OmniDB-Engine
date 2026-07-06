import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/omnidb/Workspace";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return <Workspace />;
}
