import type { Metadata } from "next";
import { TEAM_MEMBERS, toCandidateSlug } from "@/lib/teamData";
import { PUBLIC_TEAM_STATUSES } from "@/lib/teamDb";
import { prisma } from "@/lib/prisma";
import CandidateDetailServer, {
  buildCandidateMetadata,
} from "@/components/CandidateDetailServer";

export const dynamicParams = true;
export const revalidate = 300;

export async function generateStaticParams() {
  const staticList = TEAM_MEMBERS.map((member) => ({
    id: toCandidateSlug(member.name),
  }));

  try {
    const dbMembers = await prisma.teamMember.findMany({
      where: {
        status: { in: [...PUBLIC_TEAM_STATUSES] },
      },
      select: { id: true, name: true },
    });
    return [
      ...staticList,
      ...dbMembers.map((m) => ({ id: toCandidateSlug(m.name) })),
      ...dbMembers.map((m) => ({ id: m.id })),
    ];
  } catch {
    return staticList;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return buildCandidateMetadata(id);
}

export default async function OurTeamCandidateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CandidateDetailServer id={id} />;
}
