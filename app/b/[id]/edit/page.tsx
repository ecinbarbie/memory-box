import { redirect } from "next/navigation";
import { getBox } from "@/lib/get-box";
import { labelText } from "@/lib/types";
import { Body, Screen, TopBar } from "@/components/ui";
import BoxForm from "@/components/BoxForm";

export const dynamic = "force-dynamic";

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const box = await getBox(id);
  if (box.name === null) redirect(`/b/${id}`);

  return (
    <Screen>
      <TopBar back={`/b/${id}`} title={`แก้ไขกล่อง ${labelText(box.label)}`} />
      <Body>
        <BoxForm box={box} mode="edit" />
      </Body>
    </Screen>
  );
}
