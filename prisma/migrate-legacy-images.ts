import "dotenv/config";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Prisma, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const legacyHost = "sandaimetoshidashouten-jp.site";
const outputDirectories = [
  path.join(process.cwd(), "apps/web/public/images/imported"),
  path.join(process.cwd(), "apps/admin/public/images/imported"),
];
const publicPrefix = "/images/imported";

function isImageField(name: string): boolean {
  return /(image|photo|picture|logo|favicon|banner|menuimages)/i.test(name);
}

async function main() {
  const models = Prisma.dmmf.datamodel.models;
  const candidates: Array<{
    delegate: Record<string, (...args: unknown[]) => Promise<unknown>>;
    modelName: string;
    fields: string[];
    rows: Array<Record<string, unknown>>;
  }> = [];

  for (const model of models) {
    const imageFields = model.fields.filter(
      (field) => isImageField(field.name) && field.kind === "scalar" && field.type === "String"
    );
    const fields = imageFields.map((field) => field.name);
    if (fields.length === 0) continue;

    const delegateName = model.name[0].toLowerCase() + model.name.slice(1);
    const delegate = (prisma as unknown as Record<string, unknown>)[delegateName] as
      Record<string, (...args: unknown[]) => Promise<unknown>> | undefined;
    if (!delegate?.findMany) continue;

    const scalarFields = imageFields.filter((field) => !field.isList).map((field) => field.name);
    const arrayFields = imageFields.filter((field) => field.isList).map((field) => field.name);
    const select = Object.fromEntries(["id", ...fields].map((field) => [field, true]));
    const matchingRows = new Map<string, Record<string, unknown>>();
    if (scalarFields.length) {
      const OR = scalarFields.map((field) => ({ [field]: { contains: legacyHost } }));
      const rows = (await delegate.findMany({ where: { OR }, select })) as Array<
        Record<string, unknown>
      >;
      for (const row of rows) if (typeof row.id === "string") matchingRows.set(row.id, row);
    }
    if (arrayFields.length) {
      const rows = (await delegate.findMany({ select })) as Array<Record<string, unknown>>;
      for (const row of rows) {
        if (
          typeof row.id === "string" &&
          arrayFields.some(
            (field) =>
              Array.isArray(row[field]) &&
              (row[field] as unknown[]).some(
                (value) => typeof value === "string" && value.includes(legacyHost)
              )
          )
        ) {
          matchingRows.set(row.id, row);
        }
      }
    }
    const rows = [...matchingRows.values()];
    if (rows.length) candidates.push({ delegate, modelName: model.name, fields, rows });
  }

  const urls = new Set<string>();
  for (const { fields, rows } of candidates) {
    for (const row of rows) {
      for (const field of fields) {
        const value = row[field];
        for (const url of Array.isArray(value) ? value : [value]) {
          if (typeof url === "string" && url.includes(legacyHost)) urls.add(url);
        }
      }
    }
  }

  if (urls.size === 0) {
    console.log("No legacy image URLs found.");
    return;
  }

  await Promise.all(outputDirectories.map((directory) => mkdir(directory, { recursive: true })));
  const replacements = new Map<string, string>();
  for (const sourceUrl of urls) {
    const parsed = new URL(sourceUrl);
    if (parsed.protocol !== "https:" || parsed.hostname !== legacyHost) {
      throw new Error(`Refusing unexpected source URL: ${sourceUrl}`);
    }

    const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`Image download failed (${response.status}): ${sourceUrl}`);
    const contentType = response.headers.get("content-type")?.split(";", 1)[0] ?? "";
    const extensionByType: Record<string, string> = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
      "image/gif": ".gif",
      "image/avif": ".avif",
    };
    const extension = extensionByType[contentType];
    if (!extension) throw new Error(`Unsupported image content type ${contentType}: ${sourceUrl}`);

    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length || bytes.length > 20 * 1024 * 1024) {
      throw new Error(`Image is empty or exceeds the 20MB limit: ${sourceUrl}`);
    }
    const filename = `${createHash("sha256").update(sourceUrl).digest("hex")}${extension}`;
    await Promise.all(
      outputDirectories.map((directory) => writeFile(path.join(directory, filename), bytes))
    );
    replacements.set(sourceUrl, `${publicPrefix}/${filename}`);
    console.log(`Downloaded ${sourceUrl} -> ${publicPrefix}/${filename} (${bytes.length} bytes)`);
  }

  let updatedRecords = 0;
  for (const { delegate, modelName, fields, rows } of candidates) {
    for (const row of rows) {
      if (typeof row.id !== "string") continue;
      const data: Record<string, string | string[]> = {};
      for (const field of fields) {
        const value = row[field];
        if (typeof value === "string" && replacements.has(value)) {
          data[field] = replacements.get(value)!;
        } else if (
          Array.isArray(value) &&
          value.some((item) => typeof item === "string" && replacements.has(item))
        ) {
          data[field] = value.map((item) =>
            typeof item === "string" ? (replacements.get(item) ?? item) : item
          );
        }
      }
      if (Object.keys(data).length) {
        await delegate.update({ where: { id: row.id }, data });
        updatedRecords++;
      }
    }
    console.log(`${modelName}: scanned ${rows.length} matching records`);
  }

  console.log(`Updated ${updatedRecords} records for ${replacements.size} distinct images.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
