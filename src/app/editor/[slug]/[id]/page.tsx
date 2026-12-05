import { Suspense } from "react";
import { PhotoCardEditor } from "@/components/editor/PhotoCardEditor";

export default async function EditorPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#264653] text-sm font-bold text-[#E9C46A]">
          Photo Card স্টুডিও লোড হচ্ছে...
        </div>
      }
    >
      <PhotoCardEditor slug={slug} projectId={id} />
    </Suspense>
  );
}
