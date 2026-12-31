import { DIMS } from "./constants";

const FREE_MAIL = new Set(["gmail.com", "googlemail.com", "yahoo.com", "hotmail.com", "outlook.com", "live.com", "msn.com", "icloud.com", "me.com", "aol.com", "proton.me", "protonmail.com"]);

export interface UserRow {
  id: string;
  name: string;
  email: string;
  created_at: string;
  marketing_opt_in: boolean | null;
  signup_location: string | null;
  last_location: string | null;
  last_device: string | null;
  last_seen_at: string | null;
  visit_count: number;
}

export interface RubricRow {
  id: string;
  user_id: string | null;
  org: string | null;
  dimensions: { id: string; name: string }[] | null;
  scale: { label?: string } | null;
  has_password: boolean;
  title: string;
  author_name: string | null;
  created_at: string;
}

export interface FrameworkRow {
  id: string;
  user_id: string | null;
  org: string | null;
  type: string;
  title: string;
  author_name: string | null;
  created_at: string;
}

export interface ResponseRow {
  parent_id: string;
  respondent: string | null;
  role: string | null;
}

export interface EventRow {
  user_id: string;
  event: string;
  count: number;
}

export type Tally = Record<string, number>;

const bump = (tally: Tally, key: string) => {
  tally[key] = (tally[key] || 0) + 1;
};

const presetIds = new Set(DIMS.map((d) => d.id));

export function buildReport(
  users: UserRow[],
  rubrics: RubricRow[],
  frameworks: FrameworkRow[],
  rubricResponses: ResponseRow[],
  // One row per respondent per framework.
  frameworkResponses: ResponseRow[],
  events: EventRow[]
) {
  const rows = users.map((user) => {
    const ownRubrics = rubrics.filter((r) => r.user_id === user.id);
    const ownFrameworks = frameworks.filter((f) => f.user_id === user.id);
    const rubricIds = new Set(ownRubrics.map((r) => r.id));
    const frameworkIds = new Set(ownFrameworks.map((f) => f.id));
    const rr = rubricResponses.filter((r) => rubricIds.has(r.parent_id));
    const fr = frameworkResponses.filter((r) => frameworkIds.has(r.parent_id));

    const evaluators = new Set<string>();
    const evaluatorRoles: Tally = {};
    for (const response of [...rr, ...fr]) {
      const who = (response.respondent || "").trim().toLowerCase();
      if (who && who !== user.name.trim().toLowerCase()) evaluators.add(who);
      if (response.role) bump(evaluatorRoles, response.role);
    }

    const scales: Tally = {};
    const dimensions: Tally = {};
    let customDimensions = 0;
    for (const rubric of ownRubrics) {
      bump(scales, rubric.scale?.label || "Unknown");
      for (const dim of rubric.dimensions || []) {
        if (presetIds.has(dim.id)) bump(dimensions, dim.name);
        else customDimensions++;
      }
    }

    const frameworkTypes: Tally = {};
    ownFrameworks.forEach((f) => bump(frameworkTypes, f.type));

    const features: Tally = {};
    events.filter((e) => e.user_id === user.id).forEach((e) => (features[e.event] = e.count));

    const companies = [...new Set([...ownRubrics, ...ownFrameworks].map((x) => x.org?.trim()).filter(Boolean))] as string[];
    const domain = user.email.split("@")[1]?.toLowerCase() || "";

    return {
      ...user,
      companies,
      workDomain: domain && !FREE_MAIL.has(domain) ? domain : null,
      rubricCount: ownRubrics.length,
      frameworkCount: ownFrameworks.length,
      rubricResponseCount: rr.length,
      frameworkResponseCount: fr.length,
      evaluatorCount: evaluators.size,
      evaluatorRoles,
      scales,
      dimensions,
      customDimensions,
      passwordProtected: ownRubrics.filter((r) => r.has_password).length,
      frameworkTypes,
      features,
    };
  });

  const unclaimed = [
    ...rubrics.filter((r) => !r.user_id).map((r) => ({ ...r, kind: "Rubric", responses: rubricResponses })),
    ...frameworks.filter((f) => !f.user_id).map((f) => ({ ...f, kind: "Framework", responses: frameworkResponses })),
  ]
    .map((item) => ({
      id: item.id,
      kind: item.kind,
      title: item.title,
      author: item.author_name?.trim() || "Unknown",
      company: item.org?.trim() || null,
      createdAt: item.created_at,
      responseCount: item.responses.filter((r) => r.parent_id === item.id).length,
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    users: rows,
    unclaimed,
    totals: {
      users: users.length,
      marketingOptIns: users.filter((u) => u.marketing_opt_in).length,
      rubrics: rubrics.length,
      frameworks: frameworks.length,
      responses: rubricResponses.length + frameworkResponses.length,
    },
  };
}

export type Report = ReturnType<typeof buildReport>;
