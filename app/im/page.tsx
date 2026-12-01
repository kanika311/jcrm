import TeamDirectoryClient from "./TeamDirectoryClient";
import {
  getCachedPublicTeamMembers,
  getCachedTeamSponsoredAd,
} from "@/lib/teamDb";

export const revalidate = 300;

export default async function TeamDirectoryPage() {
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
