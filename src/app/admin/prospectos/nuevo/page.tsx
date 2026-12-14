import { Card, PageHeader } from "@/components/ui";
import { ProspectForm } from "@/components/admin/ProspectForm";

export const metadata = { title: "Nuevo prospecto" };

export const dynamic = "force-dynamic";

export default function NuevoProspecto() {
  return (
    <div className="max-w-xl">
      <PageHeader back={{ href: "/admin/prospectos", label: "Prospectos" }} title="Nuevo prospecto" />
      <Card>
        <ProspectForm />
      </Card>
    </div>
  );
}
