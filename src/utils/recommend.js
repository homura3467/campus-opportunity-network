// Simple, explainable scoring — no backend ML, no hidden black box.
// Higher score = more overlap between the student's own skills/interests
// and what the opportunity asks for. Company accounts get nothing
// recommended (they have no skills/interests to match against).
export function scoreOpportunity(opp, profile) {
  if (!profile || profile.role === 'company') return 0;

  let score = 0;
  const mySkills = (profile.skills || []).map((s) => s.toLowerCase());
  const myInterests = (profile.interests || []).map((s) => s.toLowerCase());
  const oppSkills = (opp.skills || []).map((s) => s.toLowerCase());

  oppSkills.forEach((s) => {
    if (mySkills.includes(s)) score += 3;
  });

  const text = `${opp.title || ''} ${opp.description || ''}`.toLowerCase();
  myInterests.forEach((interest) => {
    if (interest && text.includes(interest)) score += 1;
  });

  if (profile.university && opp.university === profile.university) score += 1;

  return score;
}
