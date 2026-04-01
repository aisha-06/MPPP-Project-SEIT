import json
import re

from rule_engine import map_score
from tfidf_engine import compute_similarity


STOPWORDS = {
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
  "into",
  "is",
  "its",
  "of",
  "on",
  "or",
  "that",
  "the",
  "their",
  "these",
  "this",
  "those",
  "to",
  "using",
  "with",
}

GENERIC_PO_TOKENS = {
  "apply",
  "engineering",
  "problem",
  "problems",
  "complex",
  "appropriate",
  "modern",
  "domain",
  "specific",
}

ACTION_PATTERNS = {
  "define": r"\bdefine|state|outline\b",
  "explain": r"\bexplain|describe|discuss|summari[sz]e\b",
  "understand": r"\bunderstand|know\b",
  "analyze": r"\banaly[sz]e|analysis|examine|assess\b",
  "compare": r"\bcompare|contrast|differentiate\b",
  "evaluate": r"\bevaluate|justify\b",
  "identify": r"\bidentify|formulate\b",
  "design": r"\bdesign|architect\b",
  "implement": r"\bimplement|develop|build|create|configure|deploy\b",
  "investigate": r"\binvestigate|research|experiment|benchmark|measure|test|validate|interpret\b",
  "use": r"\buse|apply|select|operate\b",
  "communicate": r"\bcommunicat|present|report|document|write\b",
  "manage": r"\bmanage|planning|plan|schedule|estimate|budget\b",
  "learn": r"\blearn|adapt|self[- ]?learn|independent\b",
  "recognize": r"\brecognize\b",
}

PO_ACTION_WEIGHTS = {
  "PO1": {"define": 0.18, "explain": 0.18, "understand": 0.18},
  "PO2": {"analyze": 0.2, "compare": 0.22, "evaluate": 0.22, "identify": 0.18},
  "PO3": {"design": 0.24, "implement": 0.26},
  "PO4": {"investigate": 0.26, "evaluate": 0.08, "analyze": 0.06},
  "PO5": {"use": 0.16, "implement": 0.08},
  "PO6": {"analyze": 0.06, "evaluate": 0.08, "recognize": 0.08},
  "PO8": {"recognize": 0.1, "use": 0.06, "analyze": 0.06, "evaluate": 0.06},
  "PO9": {"implement": 0.06},
  "PO10": {"communicate": 0.28},
  "PO11": {"manage": 0.3},
  "PO12": {"learn": 0.28},
}

PO_CONCEPT_PATTERNS = {
  "PO1": [
    (r"\b(concept|concepts|objective|objectives|function|functions|principle|principles|model|models|architecture|theory|fundamental|fundamentals|basic)\b", 0.24),
    (r"\b(memory management|virtual memory|process scheduling|operating system|cloud architecture|deployment model|service model)\b", 0.14),
  ],
  "PO2": [
    (r"\b(algorithm|algorithms|comparison|compare|analysis|requirement|requirements|policy|policies|trade[- ]?off|relevance|functionality|problem|problems)\b", 0.24),
    (r"\b(scheduling|synchronization|coordination|evaluation|evaluate|performance)\b", 0.18),
  ],
  "PO3": [
    (r"\b(solution|solutions|architecture|schema|module|component|workflow|prototype|design)\b", 0.26),
    (r"\b(service|services|platform|platforms|deployment|implementation|implement)\b", 0.12),
  ],
  "PO4": [
    (r"\b(research|experiment|experiments|measurement|measurements|benchmark|data|result|results|validation|testing|performance)\b", 0.26),
    (r"\b(functionality|relevance|evaluation|evaluate|examine)\b", 0.16),
  ],
  "PO5": [
    (r"\b(tool|tools|platform|platforms|technology|technologies|software|framework|frameworks|database|sql|virtualization|docker|kubernetes)\b", 0.28),
    (r"\b(aws|amazon web services|openstack|serverless|cloud service|cloud services|cloud platform|service model|service models|deployment model|deployment models|cloud architecture|service|services)\b", 0.34),
  ],
  "PO6": [
    (r"\b(societal|social|legal|safety|health|policy|compliance|governance|risk|security|privacy|confidentiality)\b", 0.28),
  ],
  "PO7": [
    (r"\b(sustainability|sustainable|environment|environmental|green|energy)\b", 0.3),
  ],
  "PO8": [
    (r"\b(ethic|ethical|integrity|professional ethics|professional responsibility|fairness|honesty)\b", 0.34),
  ],
  "PO9": [
    (r"\b(team|teams|collaboration|collaborative|leader|leadership|group)\b", 0.32),
  ],
  "PO10": [
    (r"\b(report|reports|presentation|presentations|document|documentation|discussion|writing)\b", 0.3),
  ],
  "PO11": [
    (r"\b(project|projects|project management|planning|schedule|budget|finance|estimation)\b", 0.34),
  ],
  "PO12": [
    (r"\b(lifelong learning|continuous learning|self-learning|independent learning|adaptation|adapt)\b", 0.3),
  ],
}

ROW_SIGNAL_PATTERNS = {
  "technical": r"\b(cloud|service|services|model|models|architecture|virtualization|platform|platforms|technology|technologies|database|system|systems|network|networks|software|application|applications|aws|amazon web services|openstack|serverless|deployment|security|privacy)\b",
  "knowledge": r"\b(concept|concepts|basic|fundamental|fundamentals|principle|principles|model|models|architecture|theory|objective|objectives)\b",
  "analysis": r"\b(analy[sz]e|analysis|examine|assess|evaluate|compare|contrast|differentiate|relevance|functionality|problem|problems)\b",
  "design": r"\b(design|architect|architecture|develop|build|create|configure|deploy|implementation|implement|solution|solutions|workflow|component|components)\b",
  "investigation": r"\b(investigate|research|experiment|experiments|benchmark|measure|measurement|test|testing|validate|validation|interpret|relevance|functionality|performance|examine)\b",
  "tool": r"\b(tool|tools|platform|platforms|technology|technologies|software|framework|frameworks|virtualization|aws|amazon web services|openstack|serverless|cloud service|cloud services|service model|service models|deployment model|deployment models|cloud architecture|cloud platform|service|services|database|sql|docker|kubernetes)\b",
  "impact": r"\b(societal|social|legal|safety|health|policy|compliance|governance|risk|privacy|security|confidentiality|cultural|responsibility)\b",
  "ethics": r"\b(ethic|ethical|integrity|fairness|professional responsibility|professional ethics|honesty)\b",
  "sustainability": r"\b(sustainability|sustainable|environment|environmental|green|energy)\b",
  "team": r"\b(team|teams|collaboration|collaborative|group|leader|leadership)\b",
  "communication": r"\b(report|reports|presentation|presentations|document|documentation|discussion|writing|write|communicat)\b",
  "management": r"\b(project|projects|planning|plan|schedule|budget|finance|estimation|manage|management)\b",
  "learning": r"\b(lifelong learning|continuous learning|self-learning|independent learning|adaptation|adapt|independent)\b",
}


def _tokenize(text):
  normalized = set()
  for token in re.findall(r"[a-z0-9]+", str(text or "").lower()):
    if token in STOPWORDS:
      continue
    value = token
    if len(value) > 5 and value.endswith("ing"):
      value = value[:-3]
    elif len(value) > 4 and value.endswith("ed"):
      value = value[:-2]
    elif len(value) > 4 and value.endswith("es"):
      value = value[:-2]
    elif len(value) > 3 and value.endswith("s"):
      value = value[:-1]
    if value and value not in STOPWORDS:
      normalized.add(value)
  return normalized


def _normalize_keywords(keywords):
  if keywords is None:
    return []
  if isinstance(keywords, list):
    return [str(item).strip() for item in keywords if str(item).strip()]
  if isinstance(keywords, str):
    raw = keywords.strip()
    if not raw:
      return []
    if raw.startswith("["):
      try:
        parsed = json.loads(raw)
        if isinstance(parsed, list):
          return [str(item).strip() for item in parsed if str(item).strip()]
      except Exception:
        pass
    return [item.strip() for item in raw.split(",") if item.strip()]
  return [str(keywords).strip()]


def _extract_actions(text):
  lowered = str(text or "").lower()
  actions = []
  for action, pattern in ACTION_PATTERNS.items():
    if re.search(pattern, lowered, re.IGNORECASE):
      actions.append(action)
  return actions


def _extract_focus_phrases(text):
  cleaned = re.sub(r"\s+", " ", str(text or "")).strip()
  if not cleaned:
    return []

  raw_parts = re.split(r",| and | for | using | through ", cleaned, flags=re.IGNORECASE)
  phrases = []
  for part in raw_parts:
    phrase = re.sub(
      r"^(define|describe|explain|understand|analyze|evaluate|compare|use|apply|discuss|recognize|identify)\s+",
      "",
      part.strip(),
      flags=re.IGNORECASE,
    )
    phrase = re.sub(r"\b(the|an|a)\b", " ", phrase, flags=re.IGNORECASE)
    phrase = re.sub(r"\s+", " ", phrase).strip(" .")
    if not phrase:
      continue
    if len(phrase.split()) > 1 and phrase not in phrases:
      phrases.append(phrase)
  return phrases[:3]


def _keyword_overlap_score(co_text, po_keywords, po_description):
  co_tokens = _tokenize(co_text)
  keyword_tokens = set()
  for keyword in po_keywords:
    keyword_tokens.update(_tokenize(keyword))
  description_tokens = {
    token for token in _tokenize(po_description) if token not in GENERIC_PO_TOKENS
  }
  keyword_tokens.update(description_tokens)

  if not keyword_tokens:
    return 0.0, []

  overlap = sorted(co_tokens.intersection(keyword_tokens))
  score = len(overlap) / max(3, len(keyword_tokens))
  return score, overlap[:4]


def _find_pattern_matches(text, patterns):
  matches = []
  score = 0.0
  for pattern, weight in patterns:
    found = [match.group(0).lower() for match in re.finditer(pattern, text, re.IGNORECASE)]
    if not found:
      continue
    score += weight
    for item in found:
      if item not in matches:
        matches.append(item)
  return score, matches


def _match_signal_terms(text, pattern):
  matches = []
  for match in re.finditer(pattern, text, re.IGNORECASE):
    item = match.group(0).lower()
    if item not in matches:
      matches.append(item)
  return matches


def _build_row_profile(co_text):
  lowered = str(co_text or "").lower()
  profile = {
    "text": lowered,
    "actions": _extract_actions(lowered),
  }

  for signal_name, pattern in ROW_SIGNAL_PATTERNS.items():
    hits = _match_signal_terms(lowered, pattern)
    profile[signal_name] = hits
    profile[f"{signal_name}_count"] = len(hits)

  profile["is_core_technical"] = bool(
    profile["technical_count"] or profile["knowledge_count"] or profile["tool_count"]
  )
  return profile


def _has_action(row_profile, *action_names):
  actions = set(row_profile.get("actions") or [])
  return bool(actions.intersection(action_names))


def _rubric_level(po_code, row_profile):
  text = row_profile["text"]
  technical_count = row_profile["technical_count"]
  knowledge_count = row_profile["knowledge_count"]
  analysis_count = row_profile["analysis_count"]
  design_count = row_profile["design_count"]
  investigation_count = row_profile["investigation_count"]
  tool_count = row_profile["tool_count"]
  impact_count = row_profile["impact_count"]
  ethics_count = row_profile["ethics_count"]
  sustainability_count = row_profile["sustainability_count"]
  team_count = row_profile["team_count"]
  communication_count = row_profile["communication_count"]
  management_count = row_profile["management_count"]
  learning_count = row_profile["learning_count"]
  is_core_technical = row_profile["is_core_technical"]

  if po_code == "PO1":
    return 3 if is_core_technical else 0

  if po_code == "PO2":
    if analysis_count >= 2 or _has_action(row_profile, "analyze", "compare", "evaluate", "identify"):
      return 3
    if is_core_technical and (analysis_count >= 1 or _has_action(row_profile, "explain", "understand", "use")):
      return 2
    if is_core_technical:
      return 1
    return 0

  if po_code == "PO3":
    if design_count >= 2 or _has_action(row_profile, "design", "implement"):
      return 3
    if is_core_technical and (
      tool_count >= 2
      or re.search(r"\b(service|services|platform|platforms|architecture|deployment|virtualization|solution|solutions)\b", text, re.IGNORECASE)
      or _has_action(row_profile, "use", "understand")
    ):
      return 2
    if is_core_technical:
      return 1
    return 0

  if po_code == "PO4":
    if investigation_count >= 2 or _has_action(row_profile, "investigate"):
      return 3
    if is_core_technical and (
      investigation_count >= 1
      or analysis_count >= 1
      or _has_action(row_profile, "analyze", "evaluate")
      or re.search(r"\b(functionality|relevance|performance|test|testing|data|result|results|examine)\b", text, re.IGNORECASE)
    ):
      return 2
    if is_core_technical:
      return 1
    return 0

  if po_code == "PO5":
    if tool_count >= 1 or re.search(
      r"\b(aws|amazon web services|openstack|serverless|virtualization|cloud service|cloud services|service model|service models|deployment model|deployment models|cloud architecture|cloud platform|platform|platforms|tool|tools|technology|technologies|software|framework|frameworks|database|sql)\b",
      text,
      re.IGNORECASE,
    ):
      return 3
    if is_core_technical and technical_count >= 2:
      return 2
    if is_core_technical:
      return 1
    return 0

  if po_code == "PO6":
    if re.search(r"\b(security|privacy|legal|compliance|risk|governance|confidentiality)\b", text, re.IGNORECASE):
      return 3
    if impact_count >= 1 or re.search(r"\b(societal|social|safety|health|policy|responsibility|cultural)\b", text, re.IGNORECASE):
      return 2
    if is_core_technical and _has_action(row_profile, "analyze", "evaluate", "recognize"):
      return 1
    return 0

  if po_code == "PO7":
    if sustainability_count >= 2:
      return 3
    if sustainability_count == 1:
      return 2
    return 0

  if po_code == "PO8":
    if ethics_count >= 2:
      return 3
    if ethics_count == 1:
      return 2
    return 0

  if po_code == "PO9":
    if team_count >= 2:
      return 3
    if team_count == 1:
      return 2
    return 0

  if po_code == "PO10":
    if communication_count >= 2:
      return 3
    if communication_count == 1:
      return 2
    return 0

  if po_code == "PO11":
    if management_count >= 2:
      return 3
    if management_count == 1:
      return 2
    return 0

  if po_code == "PO12":
    if learning_count >= 2:
      return 3
    if learning_count == 1:
      return 2
    return 0

  return 0


def _apply_rubric_levels(detail_row, row_profile):
  for item in detail_row:
    rubric_level = _rubric_level(item["po_code"], row_profile)
    item["rubric_level"] = rubric_level
    if rubric_level > item["level"]:
      item["level"] = rubric_level

  core_items = [
    item for item in detail_row
    if item["po_code"] in {"PO1", "PO2", "PO3", "PO4", "PO5", "PO6"} and item["level"] > 0
  ]
  if row_profile["is_core_technical"] and core_items:
    weak_core_items = [item for item in core_items if item["level"] == 1]
    if not weak_core_items:
      downgrade_candidates = [
        item
        for item in core_items
        if item["po_code"] in {"PO2", "PO3", "PO4", "PO6"} and item["level"] == 2
      ]
      if downgrade_candidates:
        weakest = min(downgrade_candidates, key=lambda item: item["raw_score"])
        weakest["level"] = 1


def _faculty_style_floor(po_code, row_profile):
  text = row_profile["text"]
  actions = set(row_profile["actions"])
  technical_count = row_profile["technical_count"]
  knowledge_count = row_profile["knowledge_count"]
  analysis_count = row_profile["analysis_count"]
  design_count = row_profile["design_count"]
  investigation_count = row_profile["investigation_count"]
  tool_count = row_profile["tool_count"]
  impact_count = row_profile["impact_count"]
  ethics_count = row_profile["ethics_count"]
  sustainability_count = row_profile["sustainability_count"]
  team_count = row_profile["team_count"]
  communication_count = row_profile["communication_count"]
  management_count = row_profile["management_count"]
  learning_count = row_profile["learning_count"]
  is_core_technical = row_profile["is_core_technical"]

  if po_code == "PO1":
    if not is_core_technical:
      return 0.0
    floor = 0.62
    if knowledge_count or actions.intersection({"define", "explain", "understand"}):
      floor = 0.72
    if technical_count >= 3 or tool_count >= 2:
      floor = max(floor, 0.76)
    return min(floor, 0.84)

  if po_code == "PO2":
    if analysis_count:
      floor = 0.48
      if analysis_count >= 2 or actions.intersection({"analyze", "compare", "evaluate", "identify"}):
        floor = 0.6
      return min(floor, 0.8)
    if is_core_technical and actions.intersection({"explain", "understand", "use"}):
      return 0.42
    return 0.0

  if po_code == "PO3":
    if design_count or "implement" in actions:
      floor = 0.48
      if design_count >= 2 or (tool_count >= 2 and actions.intersection({"use", "implement"})):
        floor = 0.6
      return min(floor, 0.78)
    if tool_count >= 2 and actions.intersection({"use", "understand"}):
      if re.search(r"\b(service|services|platform|platforms|architecture|deployment|virtualization)\b", text, re.IGNORECASE):
        return 0.44
      return 0.24
    if tool_count >= 2 and "explain" in actions and re.search(
      r"\b(architecture|deployment model|service model)\b", text, re.IGNORECASE
    ):
      return 0.24
    return 0.0

  if po_code == "PO4":
    if investigation_count or analysis_count >= 2:
      floor = 0.42
      if actions.intersection({"investigate", "analyze", "evaluate"}) or investigation_count >= 2:
        floor = 0.54
      if re.search(r"\b(functionality|relevance|performance|test|testing|data|result|results|examine)\b", text, re.IGNORECASE):
        floor += 0.06
      return min(floor, 0.76)
    if tool_count >= 2 and actions.intersection({"use", "understand"}):
      return 0.42
    return 0.0

  if po_code == "PO5":
    if tool_count:
      floor = 0.64
      if tool_count >= 2 or actions.intersection({"use", "implement"}):
        floor = 0.76
      if technical_count >= 3:
        floor = max(floor, 0.78)
      return min(floor, 0.86)
    if technical_count >= 3 and re.search(
      r"\b(cloud|platform|service|services|technology|technologies|software|system|systems|database|network|networks)\b",
      text,
      re.IGNORECASE,
    ):
      return 0.44
    return 0.0

  if po_code == "PO6":
    if not impact_count:
      return 0.0
    floor = 0.32 if impact_count == 1 else 0.46
    if re.search(r"\b(security|privacy|legal|compliance|risk|governance|confidentiality)\b", text, re.IGNORECASE):
      floor = max(floor, 0.68)
    return min(floor, 0.82)

  if po_code == "PO7" and sustainability_count:
    return 0.62 if sustainability_count >= 2 else 0.44

  if po_code == "PO8" and ethics_count:
    return 0.68 if ethics_count >= 2 else 0.52

  if po_code == "PO9" and team_count:
    return 0.68 if team_count >= 2 else 0.44

  if po_code == "PO10" and communication_count:
    return 0.68 if communication_count >= 2 else 0.44

  if po_code == "PO11" and management_count:
    return 0.68 if management_count >= 2 else 0.44

  if po_code == "PO12" and learning_count:
    return 0.68 if learning_count >= 2 else 0.44

  return 0.0


def _strong_alignment_floor(po_code, lowered, actions):
  knowledge_terms = r"\b(concept|concepts|objective|objectives|function|functions|principle|principles|model|models|architecture|memory management|virtual memory|operating system)\b"
  analytical_terms = r"\b(algorithm|algorithms|scheduling|synchronization|coordination|requirement|requirements|policy|policies|relevance|functionality|comparison|performance)\b"
  design_terms = r"\b(solution|solutions|architecture|schema|module|component|workflow|prototype)\b"
  research_terms = r"\b(research|experiment|experiments|measurement|benchmark|data|result|results|validation|testing|performance|functionality|relevance|examine)\b"
  tool_terms = r"\b(tool|tools|platform|platforms|technology|technologies|software|framework|frameworks|database|sql|virtualization|aws|amazon web services|openstack|serverless|cloud service|cloud services|service model|service models|deployment model|deployment models|cloud architecture|cloud platform|service|services|docker|kubernetes)\b"
  social_terms = r"\b(societal|social|legal|safety|health|policy|compliance|governance|risk|security|privacy|confidentiality)\b"
  ethics_terms = r"\b(ethic|ethical|integrity|professional ethics|professional responsibility|fairness|honesty)\b"

  if po_code == "PO1" and set(actions).intersection({"define", "explain", "understand"}) and re.search(
    knowledge_terms, lowered, re.IGNORECASE
  ):
    return 0.68

  if po_code == "PO2" and set(actions).intersection({"analyze", "compare", "evaluate", "identify"}) and re.search(
    analytical_terms, lowered, re.IGNORECASE
  ):
    return 0.7

  if po_code == "PO3" and set(actions).intersection({"design", "implement"}) and re.search(
    design_terms, lowered, re.IGNORECASE
  ):
    return 0.74

  if po_code == "PO4" and "investigate" in actions and re.search(research_terms, lowered, re.IGNORECASE):
    return 0.7

  if po_code == "PO5":
    if "use" in actions and re.search(tool_terms, lowered, re.IGNORECASE):
      return 0.76
    if re.search(r"\b(aws|amazon web services|openstack|serverless|virtualization|sql|database|docker|kubernetes)\b", lowered, re.IGNORECASE):
      return 0.62

  if po_code == "PO6" and re.search(social_terms, lowered, re.IGNORECASE):
    if re.search(r"\b(security|privacy|legal|compliance|risk|governance|confidentiality)\b", lowered, re.IGNORECASE):
      return 0.72
    return 0.62

  if po_code == "PO8":
    if len(re.findall(r"\b(ethic|ethical|integrity|professional ethics|professional responsibility|fairness|honesty)\b", lowered, re.IGNORECASE)) >= 2:
      return 0.72
    if re.search(ethics_terms, lowered, re.IGNORECASE):
      return 0.62

  return 0.0


def _apply_penalties(po_code, lowered, score):
  adjusted = score

  if po_code == "PO11":
    if re.search(r"\b(memory|storage|process)\s+management\b", lowered, re.IGNORECASE) and not re.search(
      r"\b(project|projects|schedule|budget|finance|planning|estimation)\b",
      lowered,
      re.IGNORECASE,
    ):
      adjusted -= 0.5

  if po_code == "PO3" and not re.search(r"\b(design|implement|develop|build|create|configure|deploy|architecture)\b", lowered, re.IGNORECASE):
    adjusted -= 0.18

  if po_code == "PO5" and re.search(r"\bservice|services\b", lowered, re.IGNORECASE) and not re.search(
    r"\b(cloud service|cloud services|aws|amazon web services|openstack|serverless|tool|tools|platform|platforms|software|technology|technologies|database|sql|virtualization)\b",
    lowered,
    re.IGNORECASE,
  ):
    adjusted -= 0.18

  if po_code == "PO4" and not re.search(
    r"\b(investigate|research|experiment|benchmark|measure|test|validate|data|performance|result|results)\b",
    lowered,
    re.IGNORECASE,
  ):
    adjusted -= 0.14

  return max(0.0, adjusted)


def _semantic_boost(po_code, co_text):
  lowered = str(co_text or "").lower()
  actions = _extract_actions(lowered)
  action_weights = PO_ACTION_WEIGHTS.get(po_code, {})

  score = sum(action_weights.get(action, 0.0) for action in actions)
  pattern_score, pattern_matches = _find_pattern_matches(
    lowered, PO_CONCEPT_PATTERNS.get(po_code, [])
  )
  score += pattern_score

  strong_floor = _strong_alignment_floor(po_code, lowered, actions)
  score = max(score, strong_floor)
  score = _apply_penalties(po_code, lowered, score)

  semantic_matches = []
  for action in actions:
    if action in action_weights and action not in semantic_matches:
      semantic_matches.append(action)
  for item in pattern_matches:
    if item not in semantic_matches:
      semantic_matches.append(item)

  return min(score, 0.86), semantic_matches[:5], actions


def _promote_top_match(raw_scores, details):
  positive_candidates = [
    (index, score)
    for index, score in enumerate(raw_scores)
    if score >= 0.52 and details[index]["level"] >= 2
  ]
  if not positive_candidates:
    return

  top_index, top_score = max(positive_candidates, key=lambda item: item[1])
  sorted_scores = sorted(raw_scores, reverse=True)
  second_score = sorted_scores[1] if len(sorted_scores) > 1 else 0.0
  if top_score >= 0.62 and top_score - second_score >= 0.08:
    details[top_index]["level"] = 3


def _trim_row(details, raw_scores, max_positive=4):
  positive_indices = [index for index, item in enumerate(details) if item["level"] > 0]
  if len(positive_indices) <= max_positive:
    return set(range(len(details)))

  ranked = sorted(
    positive_indices,
    key=lambda index: (details[index]["level"], raw_scores[index]),
    reverse=True,
  )[:max_positive]
  allowed = set(ranked)
  for index, score in enumerate(raw_scores):
    if score >= 0.6 or details[index]["level"] >= 3:
      allowed.add(index)
  return allowed


def build_keyword_matrix(cos, po_rows):
  po_texts = []
  normalized_rows = []
  for row in po_rows:
    keywords = _normalize_keywords(row.get("keywords"))
    description = str(row.get("description") or "").strip()
    po_texts.append(" ".join([description, " ".join(keywords)]).strip())
    normalized_rows.append(
      {
        "po_code": row.get("po_code"),
        "description": description,
        "keywords": keywords,
      }
    )

  similarity_matrix = compute_similarity(cos, po_texts)
  matrix = []
  details = []
  confidences = []

  for row_index, co_text in enumerate(cos):
    detail_row = []
    raw_scores = []
    focus_phrases = _extract_focus_phrases(co_text)
    row_profile = _build_row_profile(co_text)

    for col_index, po_row in enumerate(normalized_rows):
      tfidf_score = float(similarity_matrix[row_index][col_index]) if len(similarity_matrix) else 0.0
      keyword_score, overlap = _keyword_overlap_score(
        co_text, po_row["keywords"], po_row["description"]
      )
      semantic_score, semantic_matches, action_tags = _semantic_boost(
        po_row["po_code"], co_text
      )
      faculty_floor = _faculty_style_floor(po_row["po_code"], row_profile)

      combined_score = max(keyword_score * 0.3 + tfidf_score * 0.12 + semantic_score, faculty_floor)
      if overlap:
        combined_score += 0.04 + min(len(overlap), 3) * 0.03

      combined_score = min(1.0, combined_score)
      level = map_score(combined_score)
      confidence = round(min(0.99, 0.46 + combined_score * 0.48), 2)
      confidences.append(confidence)
      raw_scores.append(combined_score)

      detail_row.append(
        {
          "po_code": po_row["po_code"],
          "po_title": po_row["description"],
          "po_description": po_row["description"],
          "keywords": po_row["keywords"],
          "level": level,
          "confidence": confidence,
          "matched_keywords": overlap,
          "semantic_matches": semantic_matches,
          "action_tags": action_tags,
          "focus_phrases": focus_phrases,
          "similarity": round(tfidf_score, 3),
          "raw_score": round(combined_score, 3),
          "faculty_floor": round(faculty_floor, 3),
        }
      )

    _promote_top_match(raw_scores, detail_row)
    _apply_rubric_levels(detail_row, row_profile)
    trimmed_levels = [item["level"] for item in detail_row]

    matrix.append(trimmed_levels)
    details.append(detail_row)

  average_confidence = round(sum(confidences) / len(confidences), 2) if confidences else 0.0
  return matrix, details, [row["po_code"] for row in normalized_rows], average_confidence
