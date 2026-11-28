import { servePreviewMedia } from "@resto-hub/utils/preview-media";

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  return servePreviewMedia((await params).name);
}
