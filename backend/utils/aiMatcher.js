/**
 * Simple keyword-based matching algorithm to score resumes against job requirements
 * @param {Object} candidateProfile - The candidate profile containing skills, experience, education
 * @param {Object} job - The job posting containing skillsRequired, description
 * @returns {Object} - Match analysis containing matchScore (0-100), matchedKeywords, and missingKeywords
 */
const calculateMatchScore = (candidateProfile, job) => {
  if (!candidateProfile || !job) {
    return { matchScore: 0, matchedKeywords: [], missingKeywords: [] };
  }

  // Gather all candidate text
  const candidateSkills = (candidateProfile.skills || []).map((s) => s.toLowerCase().trim());
  const candidateExpText = (candidateProfile.experience || [])
    .map((exp) => `${exp.title} ${exp.company} ${exp.description || ''}`)
    .join(' ')
    .toLowerCase();

  // Combine into a candidate word pool
  const candidatePool = [...candidateSkills];
  // extract potential words from experience text
  const words = candidateExpText.match(/\b[a-z0-9+#-]+\b/g) || [];
  words.forEach((w) => {
    if (w.length > 2 && !candidatePool.includes(w)) {
      candidatePool.push(w);
    }
  });

  // Gather required job skills and keywords
  const requiredSkills = (job.skillsRequired || []).map((s) => s.toLowerCase().trim());
  
  if (requiredSkills.length === 0) {
    return { matchScore: 100, matchedKeywords: [], missingKeywords: [] };
  }

  // Count matches
  const matchedKeywords = [];
  const missingKeywords = [];

  requiredSkills.forEach((skill) => {
    // Check direct matching in candidate skills array or experience words
    const isMatched = candidatePool.some((candidateSkill) => {
      return (
        candidateSkill === skill ||
        candidateSkill.includes(skill) ||
        skill.includes(candidateSkill)
      );
    });

    if (isMatched) {
      matchedKeywords.push(skill);
    } else {
      missingKeywords.push(skill);
    }
  });

  // Calculate score
  const matchScore = Math.round((matchedKeywords.length / requiredSkills.length) * 100);

  return {
    matchScore,
    matchedKeywords,
    missingKeywords,
  };
};

module.exports = {
  calculateMatchScore,
};
