import { ContentGalleryManager } from "@/shared/components/content-gallery-manager";

export default function MyCraftMonjaAdminPage() {
  return (
    <ContentGalleryManager
      endpoint="/api/my-craft-monja"
      title="マイクラフトもんじゃ"
      subtitle="お客様のもんじゃ写真と説明を管理します"
      kind="monja"
    />
  );
}
