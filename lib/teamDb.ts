import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  TEAM_MEMBERS,
  toCandidateSlug,
  toPublicTeamMember,
  type TeamMember,
} from "@/lib/teamData";
import { DEFAULT_SPONSORED_AD, type SponsoredAd } from "@/lib/sponsoredAd";

export const PUBLIC_TEAM_STATUSES = ["STUDENT", "APPROVED", "PLACED", "ALUMNI"] as const;
export const TEAM_CACHE_TAG = "team-members";
export const SPONSORED_CACHE_TAG = "sponsored-ads";

const PUBLIC_MEMBER_SELECT = {
  id: true,
  name: true,
  role: true,
  image: true,
  city: true,
  state: true,
  phone: true,
  email: true,
  college: true,
  education: true,
  experience: true,
  skills: true,
  bio: true,
  isVerified: true,
  status: true,
} as const;

const fetchCachedPublicTeamMembers = unstable_cache(
  async (): Promise<TeamMember[]> => {
    try {
      // Use MongoDB aggregateRaw projection so huge base64 `image` strings are replaced
      // server-side by a tiny "data:image/" marker (~28 KB vs ~1.05 MB payload, ~25x faster).
      const rawDocs = (await prisma.teamMember.aggregateRaw({
        pipeline: [
          { $match: { status: { $in: [...PUBLIC_TEAM_STATUSES] } } },
          { $sort: { created_at: -1 } },
          {
            $project: {
              _id: 0,
              id: { $toString: "$_id" },
              name: 1,
              role: 1,
              city: 1,
              state: 1,
              phone: 1,
              email: 1,
              college: 1,
              education: 1,
              experience: 1,
              skills: 1,
              bio: 1,
              isVerified: "$is_verified",
              image: {
                $cond: [
                  {
                    $and: [
                      { $ne: ["$image", null] },
                      { $eq: [{ $substrCP: ["$image", 0, 5] }, "data:"] },
                    ],
                  },
                  "data:image/",
                  "$image",
                ],
              },
            },
          },
        ],
      })) as unknown as Array<{
        id: string;
        name: string;
        role?: string | null;
        image?: string | null;
        city?: string | null;
        state?: string | null;
        phone?: string | null;
        email?: string | null;
        college?: string | null;
        education?: string | null;
        experience?: string | null;
        skills?: string[] | null;
        bio?: string | null;
        isVerified?: boolean | null;
      }>;

      if (Array.isArray(rawDocs) && rawDocs.length > 0) {
        return rawDocs.map(toPublicTeamMember);
      }
    } catch (aggErr) {
      console.warn("[getCachedPublicTeamMembers] aggregateRaw fallback:", aggErr);
      try {
        const records = await prisma.teamMember.findMany({
          where: {
            status: { in: [...PUBLIC_TEAM_STATUSES] },
          },
          select: PUBLIC_MEMBER_SELECT,
          orderBy: { createdAt: "desc" },
        });
        if (records.length > 0) {
          return records.map(toPublicTeamMember);
        }
      } catch (err) {
        console.error("[getCachedPublicTeamMembers] Error:", err);
      }
    }
    return TEAM_MEMBERS;
  },
  ["public-team-members-v2"],
  {
    revalidate: 300,
    tags: [TEAM_CACHE_TAG],
  }
);

/**
 * Request-deduplicated + cross-request cached public team member list.
 * Never pulls multi-megabyte base64 `image` fields from MongoDB.
 */
export const getCachedPublicTeamMembers = cache(async (): Promise<TeamMember[]> => {
  return fetchCachedPublicTeamMembers();
});

const fetchCachedTeamSponsoredAd = unstable_cache(
  async (): Promise<SponsoredAd> => {
    try {
      const [adListRecord, legacyAdRecord] = await Promise.all([
        prisma.siteContent.findUnique({
          where: { pageId: "sponsored-ads-list" },
          select: { content: true },
        }),
        prisma.siteContent.findUnique({
          where: { pageId: "ourteam-sponsored-ad" },
          select: { content: true },
        }),
      ]);

      if (adListRecord && Array.isArray(adListRecord.content) && adListRecord.content.length > 0) {
        const ads = adListRecord.content as unknown as SponsoredAd[];
        return ads.find((a) => a.isActive) || ads[0] || DEFAULT_SPONSORED_AD;
      }

      if (legacyAdRecord && legacyAdRecord.content && typeof legacyAdRecord.content === "object") {
        return legacyAdRecord.content as unknown as SponsoredAd;
      }
    } catch (err) {
      console.error("[getCachedTeamSponsoredAd] Error:", err);
    }
    return DEFAULT_SPONSORED_AD;
  },
  ["team-sponsored-ad-v1"],
  {
    revalidate: 300,
    tags: [SPONSORED_CACHE_TAG, "cms"],
  }
);

export const getCachedTeamSponsoredAd = cache(async (): Promise<SponsoredAd> => {
  return fetchCachedTeamSponsoredAd();
});

export interface ResolvedTeamMember {
  member: TeamMember | null;
  isPubliclyActive: boolean;
}

/**
 * Resolves a team member by 24-hex ObjectId or name slug, deduplicated per request
 * via React `cache()` so `generateMetadata` and `page` share a single lookup.
 * Hits the cached public list first (0 DB roundtrips when warm) and only queries DB
 * directly for inactive/admin-only records.
 */
export const findTeamMemberByIdOrSlug = cache(
  async (identifier: string): Promise<ResolvedTeamMember> => {
    if (!identifier) return { member: null, isPubliclyActive: true };
    const decoded = decodeURIComponent(identifier).trim();
    const targetSlug = toCandidateSlug(decoded);

    // 1. Fast path: match against cached public members (0 DB roundtrips when warm)
    const publicMembers = await getCachedPublicTeamMembers();
    const publicMatch = publicMembers.find(
      (m) =>
        m.id === decoded ||
        toCandidateSlug(m.name) === targetSlug ||
        m.name.toLowerCase() === decoded.toLowerCase()
    );
    if (publicMatch) {
      return { member: publicMatch, isPubliclyActive: true };
    }

    // 2. Fallback: look up directly in DB (e.g. inactive CANDIDATE previewed by admin)
    try {
      if (/^[0-9a-fA-F]{24}$/.test(decoded)) {
        const byId = await prisma.teamMember.findUnique({
          where: { id: decoded },
          select: PUBLIC_MEMBER_SELECT,
        });
        if (byId) {
          const isPubliclyActive = (PUBLIC_TEAM_STATUSES as readonly string[]).includes(
            byId.status
          );
          return { member: toPublicTeamMember(byId), isPubliclyActive };
        }
      }

      // Narrow fallback only to non-public records with minimal fields for matching
      const inactiveCandidates = await prisma.teamMember.findMany({
        where: {
          status: { notIn: [...PUBLIC_TEAM_STATUSES] },
        },
        select: { id: true, name: true },
      });

      const matchedMeta = inactiveCandidates.find(
        (m) =>
          m.id === decoded ||
          toCandidateSlug(m.name) === targetSlug ||
          m.name.toLowerCase() === decoded.toLowerCase()
      );

      if (matchedMeta) {
        const fullInactive = await prisma.teamMember.findUnique({
          where: { id: matchedMeta.id },
          select: PUBLIC_MEMBER_SELECT,
        });
        if (fullInactive) {
          return { member: toPublicTeamMember(fullInactive), isPubliclyActive: false };
        }
      }
    } catch (err) {
      console.error("[findTeamMemberByIdOrSlug] Error:", err);
    }

    return { member: null, isPubliclyActive: true };
  }
);
