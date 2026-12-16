import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  if (!slug || !/^[a-z0-9.-]+$/.test(slug)) {
    return NextResponse.json({ ok: false, error: "Invalid media slug" }, { status: 400 });
  }

  const asset = await prisma.mediaAsset.findUnique({
    where: { slug },
    select: {
      bytes: true,
      mimeType: true,
      byteSize: true,
    },
  });

  if (!asset) {
    return NextResponse.json({ ok: false, error: "Media not found" }, { status: 404 });
  }

  return new NextResponse(Buffer.from(asset.bytes), {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Length": String(asset.byteSize),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
