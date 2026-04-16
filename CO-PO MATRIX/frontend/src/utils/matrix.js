import api from "./api";

const PROGRAM_OUTCOMES = [
  {
    po_code: "PO1",
    title: "Engineering knowledge",
    description:
      "Apply mathematics, science, and engineering fundamentals to solve computing problems.",
    keywords: ["engineering", "mathematics", "science", "fundamentals", "computing", "knowledge"],
  },
  {
    po_code: "PO2",
    title: "Problem analysis",
    description:
      "Identify, analyze, and review complex technical problems using first principles.",
    keywords: ["analyze", "analysis", "problem", "identify", "review", "logic", "reasoning"],
  },
  {
    po_code: "PO3",
    title: "Design and development",
    description:
      "Design and build software, systems, or processes that satisfy specified needs.",
    keywords: ["design", "develop", "create", "implement", "build", "architecture", "solution"],
  },
  {
    po_code: "PO4",
    title: "Investigations",
    description:
      "Use experiments, research methods, testing, and data interpretation for technical study.",
    keywords: ["research", "investigate", "experiment", "evaluate", "test", "data", "interpret"],
  },
  {
    po_code: "PO5",
    title: "Modern tool usage",
    description:
      "Select and apply suitable platforms, tools, and technologies for engineering work.",
    keywords: ["tool", "technology", "software", "platform", "simulation", "database", "framework"],
  },
  {
    po_code: "PO6",
    title: "Engineer and society",
    description:
      "Assess social, legal, safety, and professional implications of engineering practice.",
    keywords: ["society", "legal", "safety", "policy", "professional", "impact", "community"],
  },
  {
    po_code: "PO7",
    title: "Environment and sustainability",
    description:
      "Understand sustainability and environmental impact in technical decision making.",
    keywords: ["environment", "sustainable", "sustainability", "green", "resource", "ethical impact"],
  },
  {
    po_code: "PO8",
    title: "Ethics",
    description:
      "Apply ethical principles and professional responsibility in academic and technical work.",
    keywords: ["ethics", "ethical", "integrity", "responsibility", "fairness", "privacy"],
  },
  {
    po_code: "PO9",
    title: "Individual and team work",
    description:
      "Work effectively as an individual and as a member or leader in teams.",
    keywords: ["team", "collaboration", "leader", "leadership", "group", "coordination"],
  },
  {
    po_code: "PO10",
    title: "Communication",
    description:
      "Communicate technical ideas clearly through speaking, writing, and documentation.",
    keywords: ["communicate", "presentation", "documentation", "report", "write", "explain"],
  },
  {
    po_code: "PO11",
    title: "Project management and finance",
    description:
      "Apply project planning, estimation, scheduling, and management principles.",
    keywords: ["project", "management", "plan", "planning", "schedule", "budget", "estimate"],
  },
  {
    po_code: "PO12",
    title: "Life-long learning",
    description:
      "Recognize the need for self-learning and continuous professional development.",
    keywords: ["learn", "learning", "self", "adapt", "continuous", "improve", "independent"],
  },
];

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "in",
  "is",
  "it",
  "of",
  "on",
  "or",
  "that",
  "the",
  "their",
  "this",
  "to",
  "using",
  "with",
]);

const LOCAL_MODEL = "local-faculty-rules-v4";
const MATRIX_ENGINE_VERSION = "matrix-v4";

const SIGNAL_PATTERNS = {
  technical:
    /\b(cloud|service|services|model|models|architecture|virtualization|platform|platforms|technology|technologies|database|system|systems|network|networks|software|application|applications|aws|amazon web services|openstack|serverless|deployment|security|privacy)\b/gi,
  knowledge:
    /\b(concept|concepts|basic|fundamental|fundamentals|principle|principles|model|models|architecture|theory|objective|objectives)\b/gi,
  analysis:
    /\b(analy[sz]e|analysis|examine|assess|evaluate|compare|contrast|differentiate|relevance|functionality|problem|problems)\b/gi,
  design:
    /\b(design|architect|architecture|develop|build|create|configure|deploy|implementation|implement|solution|solutions|workflow|component|components)\b/gi,
  investigation:
    /\b(investigate|research|experiment|experiments|benchmark|measure|measurement|test|testing|validate|validation|interpret|relevance|functionality|performance|examine)\b/gi,
  tool:
    /\b(tool|tools|platform|platforms|technology|technologies|software|framework|frameworks|virtualization|aws|amazon web services|openstack|serverless|cloud service|cloud services|service model|service models|deployment model|deployment models|cloud architecture|cloud platform|service|services|database|sql|docker|kubernetes)\b/gi,
  impact:
    /\b(societal|social|legal|safety|health|policy|compliance|governance|risk|privacy|security|confidentiality|cultural|responsibility)\b/gi,
  ethics:
    /\b(ethic|ethical|integrity|fairness|professional responsibility|professional ethics|honesty)\b/gi,
  sustainability: /\b(sustainability|sustainable|environment|environmental|green|energy)\b/gi,
  team: /\b(team|teams|collaboration|collaborative|group|leader|leadership)\b/gi,
  communication:
    /\b(report|reports|presentation|presentations|document|documentation|discussion|writing|write|communicat)\b/gi,
  management:
    /\b(project|projects|planning|plan|schedule|budget|finance|estimation|manage|management)\b/gi,
  learning:
    /\b(lifelong learning|continuous learning|self-learning|independent learning|adaptation|adapt|independent)\b/gi,
};

const tokenize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token && !STOP_WORDS.has(token));

const intersection = (left, right) => {
  const rightSet = new Set(right);
  return [...new Set(left.filter((token) => rightSet.has(token)))];
};

const cloneRegex = (regex) => new RegExp(regex.source, regex.flags);

const findUniqueMatches = (text, pattern) => {
  const matches = [];
  for (const match of String(text || "").toLowerCase().matchAll(cloneRegex(pattern))) {
    const value = match[0].toLowerCase();
    if (!matches.includes(value)) {
      matches.push(value);
    }
  }
  return matches;
};

const extractActions = (text) => {
  const lowered = String(text || "").toLowerCase();
  const actions = [];
  const actionChecks = {
    define: /\bdefine|state|outline\b/i,
    explain: /\bexplain|describe|discuss|summari[sz]e\b/i,
    understand: /\bunderstand|know\b/i,
    analyze: /\banaly[sz]e|analysis|examine|assess\b/i,
    compare: /\bcompare|contrast|differentiate\b/i,
    evaluate: /\bevaluate|justify\b/i,
    identify: /\bidentify|formulate\b/i,
    design: /\bdesign|architect\b/i,
    implement: /\bimplement|develop|build|create|configure|deploy\b/i,
    investigate: /\binvestigate|research|experiment|benchmark|measure|test|validate|interpret\b/i,
    use: /\buse|apply|select|operate\b/i,
    communicate: /\bcommunicat|present|report|document|write\b/i,
    manage: /\bmanage|planning|plan|schedule|estimate|budget\b/i,
    learn: /\blearn|adapt|self[- ]?learn|independent\b/i,
    recognize: /\brecognize\b/i,
  };

  Object.entries(actionChecks).forEach(([action, pattern]) => {
    if (pattern.test(lowered)) {
      actions.push(action);
    }
  });

  return actions;
};

const buildRowProfile = (coText) => {
  const text = String(coText || "").toLowerCase();
  const profile = {
    text,
    actions: extractActions(text),
  };

  Object.entries(SIGNAL_PATTERNS).forEach(([signal, pattern]) => {
    const hits = findUniqueMatches(text, pattern);
    profile[signal] = hits;
    profile[`${signal}Count`] = hits.length;
  });

  profile.isCoreTechnical = Boolean(
    profile.technicalCount || profile.knowledgeCount || profile.toolCount
  );

  return profile;
};

const hasAction = (rowProfile, ...actionNames) => {
  const actions = new Set(rowProfile.actions || []);
  return actionNames.some((action) => actions.has(action));
};

const getRubricLevel = (poCode, rowProfile) => {
  const {
    text,
    technicalCount,
    knowledgeCount,
    analysisCount,
    designCount,
    investigationCount,
    toolCount,
    impactCount,
    ethicsCount,
    sustainabilityCount,
    teamCount,
    communicationCount,
    managementCount,
    learningCount,
    isCoreTechnical,
  } = rowProfile;

  if (poCode === "PO1") {
    return isCoreTechnical ? 3 : 0;
  }

  if (poCode === "PO2") {
    if (analysisCount >= 2 || hasAction(rowProfile, "analyze", "compare", "evaluate", "identify")) {
      return 3;
    }
    if (isCoreTechnical && (analysisCount >= 1 || hasAction(rowProfile, "explain", "understand", "use"))) {
      return 2;
    }
    if (isCoreTechnical) {
      return 1;
    }
    return 0;
  }

  if (poCode === "PO3") {
    if (designCount >= 2 || hasAction(rowProfile, "design", "implement")) {
      return 3;
    }
    if (
      isCoreTechnical &&
      (
        toolCount >= 2 ||
        /\b(service|services|platform|platforms|architecture|deployment|virtualization|solution|solutions)\b/i.test(
          text
        ) ||
        hasAction(rowProfile, "use", "understand")
      )
    ) {
      return 2;
    }
    if (isCoreTechnical) {
      return 1;
    }
    return 0;
  }

  if (poCode === "PO4") {
    if (investigationCount >= 2 || hasAction(rowProfile, "investigate")) {
      return 3;
    }
    if (
      isCoreTechnical &&
      (
        investigationCount >= 1 ||
        analysisCount >= 1 ||
        hasAction(rowProfile, "analyze", "evaluate") ||
        /\b(functionality|relevance|performance|test|testing|data|result|results|examine)\b/i.test(text)
      )
    ) {
      return 2;
    }
    if (isCoreTechnical) {
      return 1;
    }
    return 0;
  }

  if (poCode === "PO5") {
    if (
      toolCount >= 1 ||
      /\b(aws|amazon web services|openstack|serverless|virtualization|cloud service|cloud services|service model|service models|deployment model|deployment models|cloud architecture|cloud platform|platform|platforms|tool|tools|technology|technologies|software|framework|frameworks|database|sql)\b/i.test(
        text
      )
    ) {
      return 3;
    }
    if (isCoreTechnical && technicalCount >= 2) {
      return 2;
    }
    if (isCoreTechnical) {
      return 1;
    }
    return 0;
  }

  if (poCode === "PO6") {
    if (/\b(security|privacy|legal|compliance|risk|governance|confidentiality)\b/i.test(text)) {
      return 3;
    }
    if (impactCount >= 1 || /\b(societal|social|safety|health|policy|responsibility|cultural)\b/i.test(text)) {
      return 2;
    }
    if (isCoreTechnical && hasAction(rowProfile, "analyze", "evaluate", "recognize")) {
      return 1;
    }
    return 0;
  }

  if (poCode === "PO7") {
    if (sustainabilityCount >= 2) return 3;
    if (sustainabilityCount === 1) return 2;
    return 0;
  }

  if (poCode === "PO8") {
    if (ethicsCount >= 2) return 3;
    if (ethicsCount === 1) return 2;
    return 0;
  }

  if (poCode === "PO9") {
    if (teamCount >= 2) return 3;
    if (teamCount === 1) return 2;
    return 0;
  }

  if (poCode === "PO10") {
    if (communicationCount >= 2) return 3;
    if (communicationCount === 1) return 2;
    return 0;
  }

  if (poCode === "PO11") {
    if (managementCount >= 2) return 3;
    if (managementCount === 1) return 2;
    return 0;
  }

  if (poCode === "PO12") {
    if (learningCount >= 2) return 3;
    if (learningCount === 1) return 2;
    return 0;
  }

  return 0;
};

const applyRubricLevels = (rowDetails, rowProfile) => {
  rowDetails.forEach((item) => {
    const rubricLevel = getRubricLevel(item.po_code, rowProfile);
    item.rubric_level = rubricLevel;
    if (rubricLevel > item.level) {
      item.level = rubricLevel;
    }
  });

  const coreItems = rowDetails.filter(
    (item) =>
      ["PO1", "PO2", "PO3", "PO4", "PO5", "PO6"].includes(item.po_code) && item.level > 0
  );
  if (rowProfile.isCoreTechnical && coreItems.length > 0) {
    const hasWeakCore = coreItems.some((item) => item.level === 1);
    if (!hasWeakCore) {
      const downgradeCandidates = coreItems.filter(
        (item) => ["PO2", "PO3", "PO4", "PO6"].includes(item.po_code) && item.level === 2
      );
      if (downgradeCandidates.length > 0) {
        downgradeCandidates.sort((left, right) => (left.confidence || 0) - (right.confidence || 0));
        downgradeCandidates[0].level = 1;
      }
    }
  }
};

const getFacultyFloor = (poCode, rowProfile) => {
  const {
    text,
    actions,
    technicalCount,
    knowledgeCount,
    analysisCount,
    designCount,
    investigationCount,
    toolCount,
    impactCount,
    ethicsCount,
    sustainabilityCount,
    teamCount,
    communicationCount,
    managementCount,
    learningCount,
    isCoreTechnical,
  } = rowProfile;
  const actionSet = new Set(actions);

  if (poCode === "PO1") {
    if (!isCoreTechnical) return 0;
    let floor = 0.62;
    if (knowledgeCount || ["define", "explain", "understand"].some((item) => actionSet.has(item))) {
      floor = 0.72;
    }
    if (technicalCount >= 3 || toolCount >= 2) {
      floor = Math.max(floor, 0.76);
    }
    return Math.min(floor, 0.84);
  }

  if (poCode === "PO2") {
    if (analysisCount) {
      let floor = 0.48;
      if (
        analysisCount >= 2 ||
        ["analyze", "compare", "evaluate", "identify"].some((item) => actionSet.has(item))
      ) {
        floor = 0.6;
      }
      return Math.min(floor, 0.8);
    }
    if (isCoreTechnical && ["explain", "understand", "use"].some((item) => actionSet.has(item))) {
      return 0.42;
    }
    return 0;
  }

  if (poCode === "PO3") {
    if (designCount || actionSet.has("implement")) {
      let floor = 0.48;
      if (designCount >= 2 || (toolCount >= 2 && ["use", "implement"].some((item) => actionSet.has(item)))) {
        floor = 0.6;
      }
      return Math.min(floor, 0.78);
    }
    if (toolCount >= 2 && ["use", "understand"].some((item) => actionSet.has(item))) {
      if (/\b(service|services|platform|platforms|architecture|deployment|virtualization)\b/i.test(text)) {
        return 0.44;
      }
      return 0.24;
    }
    if (
      toolCount >= 2 &&
      actionSet.has("explain") &&
      /\b(architecture|deployment model|service model)\b/i.test(text)
    ) {
      return 0.24;
    }
    return 0;
  }

  if (poCode === "PO4") {
    if (investigationCount || analysisCount >= 2) {
      let floor = 0.42;
      if (
        ["investigate", "analyze", "evaluate"].some((item) => actionSet.has(item)) ||
        investigationCount >= 2
      ) {
        floor = 0.54;
      }
      if (/\b(functionality|relevance|performance|test|testing|data|result|results|examine)\b/i.test(text)) {
        floor += 0.06;
      }
      return Math.min(floor, 0.76);
    }
    if (toolCount >= 2 && ["use", "understand"].some((item) => actionSet.has(item))) {
      return 0.42;
    }
    return 0;
  }

  if (poCode === "PO5") {
    if (toolCount) {
      let floor = 0.64;
      if (toolCount >= 2 || ["use", "implement"].some((item) => actionSet.has(item))) {
        floor = 0.76;
      }
      if (technicalCount >= 3) {
        floor = Math.max(floor, 0.78);
      }
      return Math.min(floor, 0.86);
    }
    if (
      technicalCount >= 3 &&
      /\b(cloud|platform|service|services|technology|technologies|software|system|systems|database|network|networks)\b/i.test(
        text
      )
    ) {
      return 0.44;
    }
    return 0;
  }

  if (poCode === "PO6") {
    if (!impactCount) return 0;
    let floor = impactCount === 1 ? 0.32 : 0.46;
    if (/\b(security|privacy|legal|compliance|risk|governance|confidentiality)\b/i.test(text)) {
      floor = Math.max(floor, 0.68);
    }
    return Math.min(floor, 0.82);
  }

  if (poCode === "PO7" && sustainabilityCount) {
    return sustainabilityCount >= 2 ? 0.62 : 0.44;
  }

  if (poCode === "PO8" && ethicsCount) {
    return ethicsCount >= 2 ? 0.68 : 0.52;
  }

  if (poCode === "PO9" && teamCount) {
    return teamCount >= 2 ? 0.68 : 0.44;
  }

  if (poCode === "PO10" && communicationCount) {
    return communicationCount >= 2 ? 0.68 : 0.44;
  }

  if (poCode === "PO11" && managementCount) {
    return managementCount >= 2 ? 0.68 : 0.44;
  }

  if (poCode === "PO12" && learningCount) {
    return learningCount >= 2 ? 0.68 : 0.44;
  }

  return 0;
};

const buildExplanation = (po, level, matchedTerms) => {
  const focus = matchedTerms.length > 0 ? matchedTerms.join(", ") : "core learning objectives";
  if (level === 3) {
    return `${po.po_code} is strongly aligned because the course outcome directly emphasizes ${focus}.`;
  }
  if (level === 2) {
    return `${po.po_code} is moderately aligned because the course outcome meaningfully supports ${focus}.`;
  }
  if (level === 1) {
    return `${po.po_code} is weakly aligned because the course outcome only touches ${focus} indirectly.`;
  }
  return `${po.po_code} has no meaningful alignment with this course outcome.`;
};

const calculateScore = (coText, contextTokens, po, rowProfile) => {
  const coTokens = tokenize(coText);
  const poTokens = tokenize(`${po.title} ${po.description} ${po.keywords.join(" ")}`);
  const matchedTerms = intersection([...coTokens, ...contextTokens], poTokens);

  let score = matchedTerms.length * 0.12;
  if (coText.toLowerCase().includes(po.po_code.toLowerCase())) {
    score += 0.2;
  }

  if (po.po_code === "PO3" && /(design|develop|build|implement|create)/i.test(coText)) {
    score += 0.22;
  }
  if (po.po_code === "PO1" && /(explain|describe|understand|basic|concept|model|architecture)/i.test(coText)) {
    score += 0.24;
  }
  if (po.po_code === "PO2" && /(analy[sz]e|examine|evaluate|assess|relevance|functionality)/i.test(coText)) {
    score += 0.24;
  }
  if (po.po_code === "PO4" && /(research|investigate|evaluate|test|experiment)/i.test(coText)) {
    score += 0.22;
  }
  if (po.po_code === "PO5" && /(tool|software|database|platform|technology|lab)/i.test(coText)) {
    score += 0.22;
  }
  if (
    po.po_code === "PO5" &&
    /(virtualization|aws|amazon web services|openstack|serverless|cloud service|service model|deployment model|cloud architecture|services?)/i.test(
      coText
    )
  ) {
    score += 0.28;
  }
  if (po.po_code === "PO6" && /(security|privacy|legal|safety|compliance|risk|governance)/i.test(coText)) {
    score += 0.22;
  }
  if (po.po_code === "PO9" && /(team|group|collaborat|leader)/i.test(coText)) {
    score += 0.22;
  }
  if (po.po_code === "PO10" && /(present|communicat|document|report|write)/i.test(coText)) {
    score += 0.22;
  }
  if (po.po_code === "PO11" && /(project|manage|plan|schedule|budget)/i.test(coText)) {
    score += 0.22;
  }
  if (po.po_code === "PO12" && /(learn|self|adapt|improve|independent)/i.test(coText)) {
    score += 0.22;
  }
  if (po.po_code === "PO8" && /(ethic|integrity|responsib|fairness|professional)/i.test(coText)) {
    score += 0.22;
  }

  score = Math.max(score, getFacultyFloor(po.po_code, rowProfile));

  return {
    matchedTerms,
    score: Math.min(score, 0.98),
  };
};

const toLevel = (score) => {
  if (score >= 0.7) return 3;
  if (score >= 0.44) return 2;
  if (score >= 0.2) return 1;
  return 0;
};

export const DEFAULT_PROGRAM_OUTCOMES = PROGRAM_OUTCOMES;
export const DEFAULT_PO_CODES = PROGRAM_OUTCOMES.map((po) => po.po_code);

export const generateLocalMatrix = ({ subject, branch, semester, cos }) => {
  const contextTokens = tokenize(`${subject} ${branch} ${semester}`);
  const details = [];
  const levels = [];
  const confidenceValues = [];

  (cos || []).forEach((coText) => {
    const rowProfile = buildRowProfile(coText);
    const rowDetails = DEFAULT_PROGRAM_OUTCOMES.map((po) => {
      const { matchedTerms, score } = calculateScore(coText, contextTokens, po, rowProfile);
      const level = toLevel(score);
      const confidence = Number((0.45 + score * 0.45).toFixed(2));
      confidenceValues.push(confidence);
      return {
        po_code: po.po_code,
        po_title: po.title,
        level,
        confidence,
        ai_explanation: buildExplanation(po, level, matchedTerms.slice(0, 3)),
      };
    });

    applyRubricLevels(rowDetails, rowProfile);

    details.push(rowDetails);
    levels.push(rowDetails.map((item) => item.level));
  });

  const averageConfidence =
    confidenceValues.length > 0
      ? Number(
          (confidenceValues.reduce((sum, value) => sum + value, 0) / confidenceValues.length).toFixed(2)
        )
      : 0;

  return {
    levels,
    details,
    confidence: averageConfidence,
    pos: DEFAULT_PO_CODES,
    model: LOCAL_MODEL,
  };
};

// --- History API ---

export const fetchMatrixHistoryFromAPI = async () => {
    try {
        const response = await api.get("/matrix/history");
        // API returns a list of history objects. We might want to transform it back to match frontend's expected format.
        return response.data.map(item => ({
            id: item.id,
            userId: item.user_id,
            subject: item.subject,
            branch: item.branch,
            semester: item.semester,
            cos: item.cos,
            matrixData: item.matrix_data.matrix,
            matrixDetails: item.matrix_data.details,
            pos: item.matrix_data.po_codes,
            model: item.matrix_data.model,
            accuracy: item.matrix_data.confidence,
            created_at: item.created_at,
            status: "Completed"
        }));
    } catch (error) {
        console.error("Error fetching matrix history:", error);
        throw error;
    }
};

export const deleteMatrixHistoryFromAPI = async (id) => {
    try {
        const response = await api.delete(`/matrix/history/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting matrix history:", error);
        throw error;
    }
};

/**
 * @deprecated Use fetchMatrixHistoryFromAPI instead
 */
export const getMatrixHistoryForUser = (userId) => {
    const safeParse = (value, fallback) => {
        try {
            return JSON.parse(value) ?? fallback;
        } catch {
            return fallback;
        }
    };
    return safeParse(localStorage.getItem("matrixHistory"), []).filter(entry => entry.userId === (userId || 'local'));
};

/**
 * @deprecated History is now automatically saved on the backend during generation
 */
export const saveMatrixHistoryEntry = () => {};
