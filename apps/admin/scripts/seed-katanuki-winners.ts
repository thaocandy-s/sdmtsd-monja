import { createClient } from "@supabase/supabase-js";
import { PrismaClient } from "@prisma/client";

const winnerImages = [
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki99.jpeg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki98_0.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki29.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki28_2.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki28_1.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki28.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki27.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki26.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki25.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki24.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki23.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki22.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki21.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki20.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki19.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki18.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki17.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki16.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki15.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki14.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki2.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki3.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki4.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki5.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki6.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki7.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki8.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki9.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki10.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki11.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki12.jpg",
  "https://sandaimetoshidashouten-jp.site/IMG/katanuki13.jpg",
];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required");
}

const prisma = new PrismaClient();
const supabase = createClient(supabaseUrl, supabaseServiceKey);
const bucket = "media";
const folder = "challenge/winners";
const maxImageSize = 10 * 1024 * 1024;

async function readImage(response: Response, winnerNumber: number) {
  const declaredSize = Number(response.headers.get("content-length") || 0);
  if (declaredSize > maxImageSize) throw new Error(`Image ${winnerNumber} exceeds 10MB`);
  if (!response.body) throw new Error(`Image ${winnerNumber} has no response body`);

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalSize = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalSize += value.byteLength;
    if (totalSize > maxImageSize) {
      await reader.cancel();
      throw new Error(`Image ${winnerNumber} exceeds 10MB`);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

async function main() {
  for (const [index, sourceUrl] of winnerImages.entries()) {
    const winnerNumber = index + 1;
    const idSuffix = String(winnerNumber).padStart(2, "0");
    const winnerId = `seed-katanuki-winner-${idSuffix}`;
    const mediaId = `seed-katanuki-winner-media-${idSuffix}`;
    let media = await prisma.media.findUnique({ where: { id: mediaId } });

    if (!media) {
      const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw new Error(`Image ${winnerNumber} returned HTTP ${response.status}`);

      const mimeType = response.headers.get("content-type")?.split(";", 1)[0].toLowerCase();
      if (mimeType !== "image/jpeg") {
        throw new Error(
          `Image ${winnerNumber} has unsupported content type: ${mimeType || "missing"}`
        );
      }

      const bytes = await readImage(response, winnerNumber);
      if (!bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
        throw new Error(`Image ${winnerNumber} is not a valid JPEG`);
      }

      const extension = new URL(sourceUrl).pathname.toLowerCase().endsWith(".jpeg")
        ? ".jpeg"
        : ".jpg";
      const fileName = `winner-${idSuffix}${extension}`;
      const storagePath = `${folder}/${fileName}`;
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(storagePath, bytes, {
          contentType: mimeType,
          cacheControl: "31536000",
          upsert: true,
        });
      if (uploadError)
        throw new Error(`Upload for image ${winnerNumber} failed: ${uploadError.message}`);

      const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
      media = await prisma.media.upsert({
        where: { id: mediaId },
        update: {
          fileName,
          url: data.publicUrl,
          storagePath,
          mimeType,
          size: bytes.byteLength,
          alt: `Winner ${winnerNumber}`,
          tags: ["challenge", "winner", "sample"],
          folder,
        },
        create: {
          id: mediaId,
          fileName,
          url: data.publicUrl,
          storagePath,
          mimeType,
          size: bytes.byteLength,
          alt: `Winner ${winnerNumber}`,
          tags: ["challenge", "winner", "sample"],
          folder,
        },
      });
    }

    await prisma.katanukiWinner.upsert({
      where: { id: winnerId },
      update: {
        participantName: `Winner ${winnerNumber}`,
        imageUrl: media.url,
        challengeName: null,
        discountAwarded: null,
        completedAt: new Date(Date.UTC(2026, 9, 2 - index)),
        sortOrder: winnerNumber,
      },
      create: {
        id: winnerId,
        participantName: `Winner ${winnerNumber}`,
        imageUrl: media.url,
        challengeName: null,
        discountAwarded: null,
        completedAt: new Date(Date.UTC(2026, 9, 2 - index)),
        sortOrder: winnerNumber,
      },
    });

    console.log(`Imported Winner ${winnerNumber} (${winnerImages.length})`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
