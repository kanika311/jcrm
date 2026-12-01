import type { Metadata } from "next";
import TeamDirectoryClient from "../im/TeamDirectoryClient";
import { getSeoMetadata } from "@/lib/seoConfig";
import {
  getCachedPublicTeamMembers,
  getCachedTeamSponsoredAd,
} from "@/lib/teamDb";

export const revalidate = 300;

export const metadata: Metadata = getSeoMetadata("/ourteam");

export default async function OurTeamAliasPage() {
  const [displayMembers, sponsoredAd] = await Promise.all([
    getCachedPublicTeamMembers(),
    getCachedTeamSponsoredAd(),
  ]);

  return (
    <TeamDirectoryClient
      members={displayMembers}
      initialSponsoredAd={sponsoredAd}
    />
  );
}
