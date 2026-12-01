import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { TEAM_CACHE_TAG } from "@/lib/teamDb";
import { revalidatePath, revalidateTag } from "next/cache";
import sharp from "sharp";

export const dynamic = "force-dynamic";

async function convertBase64ToWebp(base64Str: string): Promise<string | null> {
  const match = base64Str.match(/^data:image\/[a-zA-Z0-9+.-]+;base64,(.+)$/);
  if (!match || !match[1]) return null;

  const buffer = Buffer.from(match[1], "base64");
  const webpBuffer = await sharp(buffer, { failOn: "none" })
    .rotate()
    .resize(320, 320, { fit: "cover" })
    .webp({ quality: 80, effort: 4 })
    .toBuffer();

  return `data:image/webp;base64,${webpBuffer.toString("base64")}`;
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let convertedMembers = 0;
    let convertedCandidates = 0;

    // 1. Clean TeamMembers
    const members = await prisma.teamMember.findMany({
      select: { id: true, name: true, image: true },
    });

    for (const m of members) {
      if (m.image && m.image.startsWith("data:image/")) {
        try {
          const webpUrl = await convertBase64ToWebp(m.image);
          if (webpUrl) {
            await prisma.teamMember.update({
              where: { id: m.id },
              data: { image: webpUrl },
            });
            convertedMembers++;
          }
        } catch (err: any) {
          console.warn("[CLEAN_MEMBER_ERR]", m.name, err?.message);
        }
      }
    }

    // 2. Clean SiteContent "placed-candidates"
    const placedContent = await prisma.siteContent.findUnique({
      where: { pageId: "placed-candidates" },
    });

    if (placedContent && placedContent.content && Array.isArray((placedContent.content as any).candidates)) {
      const candidates = [...(placedContent.content as any).candidates];
      let modified = false;

      for (let i = 0; i < candidates.length; i++) {
        const c = candidates[i];
        if (c.image && typeof c.image === "string" && c.image.startsWith("data:image/")) {
          try {
            const webpUrl = await convertBase64ToWebp(c.image);
            if (webpUrl) {
              candidates[i].image = webpUrl;
              modified = true;
              convertedCandidates++;
            }
          } catch (err: any) {
            console.warn("[CLEAN_CANDIDATE_ERR]", c.name, err?.message);
          }
        }
      }

      if (modified) {
        await prisma.siteContent.update({
          where: { pageId: "placed-candidates" },
          data: { content: { ...(placedContent.content as any), candidates } },
        });
      }
    }

    if (convertedMembers > 0 || convertedCandidates > 0) {
      try {
        revalidateTag(TEAM_CACHE_TAG, "max");
        revalidatePath("/ourteam");
        revalidatePath("/ourteam/[id]", "page");
        revalidatePath("/im");
        revalidatePath("/im/[id]", "page");
        revalidatePath("/");
      } catch {}
    }

    return NextResponse.json({
      success: true,
      convertedMembers,
      convertedCandidates,
      message: `Successfully converted ${convertedMembers} team members and ${convertedCandidates} placed candidates from base64 to compressed WebP files!`,
    });
  } catch (error: any) {
    console.error("[CLEAN_IMAGES_ERROR]", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
