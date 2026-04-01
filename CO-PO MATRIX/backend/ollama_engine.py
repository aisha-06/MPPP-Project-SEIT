import json
import os
import re
import urllib.error
import urllib.request


OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "tinyllama")
OLLAMA_TIMEOUT = int(os.getenv("OLLAMA_TIMEOUT", "8"))
_STOPWORDS = {
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "into",
  "through",
  "using",
  "use",
  "able",
  "ability",
  "course",
  "outcome",
  "program",
  "student",
  "students",
}
_GENERIC_FOCUS_TERMS = {
  "apply",
  "describe",
  "discuss",
  "examine",
  "explain",
  "recognize",
  "understand",
  "use",
  "analyze",
  "basic",
}
_CO_FILLER_TERMS = {
  "including",
  "related",
  "various",
  "different",
  "provided",
  "aspects",
  "their",
  "concept",
  "concepts",
  "computing",
  "cloud",
}
_ACTION_LABELS = {
  "define": "define",
  "explain": "explain",
  "understand": "understand",
  "analyze": "analyze",
  "compare": "compare",
  "evaluate": "evaluate",
  "identify": "identify",
  "design": "design",
  "implement": "implement",
  "investigate": "investigate",
  "use": "use",
  "communicate": "communicate",
  "manage": "manage",
  "learn": "learn independently about",
  "recognize": "recognize",
}
_PO_TARGETS = {
  "PO1": "engineering knowledge",
  "PO2": "problem analysis",
  "PO3": "design and development of solutions",
  "PO4": "investigation and interpretation of technical results",
  "PO5": "modern engineering and IT tool usage",
  "PO6": "social, legal, safety, and policy awareness",
  "PO7": "environmental and sustainability awareness",
  "PO8": "ethics, privacy, and professional responsibility",
  "PO9": "individual and team work",
  "PO10": "technical communication",
  "PO11": "project planning and management",
  "PO12": "lifelong learning and adaptation",
}


def _clean_json(text):
  match = re.search(r"\{.*\}", text or "", re.DOTALL)
  return match.group(0) if match else "{}"


def _extract_focus_terms_from_co(co_text):
  terms = []
  for token in re.findall(r"[a-z0-9]+", str(co_text or "").lower()):
    if token in _STOPWORDS or token in _GENERIC_FOCUS_TERMS or token in _CO_FILLER_TERMS:
      continue
    if len(token) <= 2 or token in terms:
      continue
    terms.append(token)
  return terms[:4]


def _extract_focus_phrases(co_text):
  cleaned = re.sub(r"\s+", " ", str(co_text or "")).strip()
  if not cleaned:
    return []

  parts = re.split(r",| and | for | using | through ", cleaned, flags=re.IGNORECASE)
  phrases = []
  for part in parts:
    phrase = re.sub(
      r"^(define|describe|explain|understand|analyze|evaluate|compare|use|apply|discuss|recognize|identify)\s+",
      "",
      part.strip(),
      flags=re.IGNORECASE,
    )
    phrase = re.sub(r"\s+", " ", phrase).strip(" .")
    if len(phrase.split()) >= 2 and phrase not in phrases:
      phrases.append(phrase)
  return phrases[:3]


def _build_focus_text(co_text, matched_keywords, semantic_matches, focus_phrases=None):
  phrases = [phrase for phrase in (focus_phrases or []) if str(phrase or "").strip()]
  if phrases:
    return "; ".join(phrases[:2])

  combined_terms = list(dict.fromkeys([*(matched_keywords or []), *(semantic_matches or [])]))
  filtered_terms = [
    term
    for term in combined_terms
    if str(term or "").strip().lower() not in _GENERIC_FOCUS_TERMS
  ]
  focus_terms = filtered_terms[:]
  for term in _extract_focus_terms_from_co(co_text):
    if term not in focus_terms:
      focus_terms.append(term)
  focus_terms = (focus_terms or combined_terms)[:3]
  return ", ".join(focus_terms)


def _build_action_text(action_tags):
  labels = []
  for tag in action_tags or []:
    label = _ACTION_LABELS.get(tag)
    if label and label not in labels:
      labels.append(label)
  if not labels:
    return "address"
  if len(labels) == 1:
    return labels[0]
  return f"{labels[0]} and {labels[1]}"


def _fallback_explanation(
  co_text,
  po_code,
  po_description,
  level,
  matched_keywords,
  semantic_matches=None,
  focus_phrases=None,
  action_tags=None,
):
  focus_text = _build_focus_text(co_text, matched_keywords, semantic_matches, focus_phrases)
  action_text = _build_action_text(action_tags)
  strength = {3: "strongly", 2: "moderately", 1: "weakly"}.get(level, "indirectly")
  target = _PO_TARGETS.get(po_code, po_description)

  if level == 0:
    return f"{co_text} does not show a meaningful alignment with {po_code}."
  if po_code == "PO1":
    return f"{po_code} is {strength} mapped because the CO asks students to {action_text} {focus_text}, which builds the foundational subject knowledge expected in {target}."
  if po_code == "PO2":
    return f"{po_code} is {strength} mapped because the CO requires students to {action_text} {focus_text}, which is a direct problem-analysis activity aligned with {target}."
  if po_code == "PO3":
    return f"{po_code} is {strength} mapped because the CO involves {action_text} {focus_text}, supporting the design and development expectations in {target}."
  if po_code == "PO4":
    return f"{po_code} is {strength} mapped because the CO requires investigation or evaluation of {focus_text}, which fits the evidence-based reasoning expected in {target}."
  if po_code == "PO5":
    return f"{po_code} is {strength} mapped because the CO involves {action_text} {focus_text}, which aligns with {target}."
  if po_code == "PO6":
    return f"{po_code} is {strength} mapped because the CO addresses societal, legal, safety, or policy concerns around {focus_text}, supporting {target}."
  if po_code == "PO8":
    return f"{po_code} is {strength} mapped because the CO highlights security, privacy, ethics, or responsibility issues in {focus_text}, which aligns with {target}."
  if focus_text:
    return f"{po_code} is {strength} mapped because the CO focuses on {focus_text}, which supports {target}."
  if level == 3:
    return f"{po_code} is strongly mapped because the course outcome directly supports {target}."
  if level == 2:
    return f"{po_code} is moderately mapped because the course outcome partially supports {target}."
  return f"{po_code} is weakly mapped because the course outcome only indirectly supports {target}."


def _tokenize(text):
  return {
    token
    for token in re.findall(r"[a-z0-9]+", str(text or "").lower())
    if len(token) > 2 and token not in _STOPWORDS
  }


def _is_usable_explanation(explanation, po_code, matched_keywords, semantic_matches, co_text, po_description):
  text = " ".join(str(explanation or "").split())
  if not text:
    return False

  lowered = text.lower()
  banned_phrases = (
    "sample explanation",
    "sample json",
    "valid json",
    "format specified",
    "product one",
    "stands for",
    "in this course",
    "the course will be taught",
    "level 2 and level 3",
    "we will",
  )
  if any(phrase in lowered for phrase in banned_phrases):
    return False

  if len(text.split()) > 35:
    return False

  mentioned_codes = {match.upper() for match in re.findall(r"\bPO\d+\b", text, re.IGNORECASE)}
  if not mentioned_codes:
    return False
  if po_code.upper() not in mentioned_codes or len(mentioned_codes) > 1:
    return False

  explanation_tokens = _tokenize(text)
  if len(explanation_tokens) < 4:
    return False

  co_signal_tokens = set()
  co_signal_tokens.update(_tokenize(co_text))
  for keyword in matched_keywords or []:
    co_signal_tokens.update(_tokenize(keyword))
  for item in semantic_matches or []:
    co_signal_tokens.update(_tokenize(item))

  if not explanation_tokens.intersection(co_signal_tokens):
    return False

  return True


def _generate_batch_explanations_with_ollama(course_context, cos, details):
  prompt_lines = [
    "Return ONLY valid JSON in this exact format:",
    '{"items":[{"co_index":1,"po_code":"PO1","explanation":"..."}]}',
    "",
    f"Course context: {course_context}",
    "",
    "Generate short academic explanations for the following CO to PO mappings.",
    "Use the exact co_index and po_code values provided.",
    "",
  ]

  has_positive_items = False
  valid_pairs = set()
  for row_index, detail_row in enumerate(details, start=1):
    positive_items = [item for item in detail_row if item["level"] > 0]
    if not positive_items:
      continue

    has_positive_items = True
    prompt_lines.append(f"CO {row_index}: {cos[row_index - 1]}")
    for item in positive_items:
      matched = ", ".join(item["matched_keywords"]) if item["matched_keywords"] else "none"
      prompt_lines.append(
        f"- co_index={row_index} | po_code={item['po_code']} | level={item['level']} | description: {item['po_description']} | matched keywords: {matched}"
      )
      valid_pairs.add((row_index, item["po_code"]))
    prompt_lines.append("")

  if not has_positive_items:
    return {}

  prompt_lines.append("Keep each explanation concise and specific to the mapping.")
  prompt = "\n".join(prompt_lines)

  payload = json.dumps(
    {
      "model": OLLAMA_MODEL,
      "prompt": prompt,
      "stream": False,
      "format": "json",
      "options": {"temperature": 0.1},
    }
  ).encode("utf-8")

  request = urllib.request.Request(
    OLLAMA_URL,
    data=payload,
    headers={"Content-Type": "application/json"},
    method="POST",
  )

  with urllib.request.urlopen(request, timeout=OLLAMA_TIMEOUT) as response:
    body = json.loads(response.read().decode("utf-8"))
    parsed = json.loads(_clean_json(body.get("response", "{}")))
    items = parsed.get("items", [])
    explanation_map = {}

    extracted_items = []
    for item in items:
      co_index = item.get("co_index")
      explanation = str(
        item.get("explanation")
        or item.get("explaination")
        or item.get("explanaion")
        or ""
      ).strip()
      if explanation and isinstance(co_index, int):
        extracted_items.append(
          {
            "co_index": co_index,
            "po_code": item.get("po_code"),
            "explanation": explanation,
          }
        )

    for item in extracted_items:
      key = (item["co_index"], item["po_code"])
      if key in valid_pairs:
        explanation_map[key] = item["explanation"]

    return explanation_map


def attach_explanations(course_context, cos, details):
  try:
    generated = _generate_batch_explanations_with_ollama(course_context, cos, details)
  except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError, ValueError):
    generated = {}

  for row_index, detail_row in enumerate(details):
    co_text = cos[row_index]

    for item in detail_row:
      fallback = _fallback_explanation(
        co_text,
        item["po_code"],
        item["po_description"],
        item["level"],
        item["matched_keywords"],
        item.get("semantic_matches"),
        item.get("focus_phrases") or _extract_focus_phrases(co_text),
        item.get("action_tags"),
      )
      candidate = generated.get((row_index + 1, item["po_code"]), "")
      item["ai_explanation"] = (
        candidate
        if _is_usable_explanation(
          candidate,
          item["po_code"],
          item["matched_keywords"],
          item.get("semantic_matches"),
          co_text,
          item["po_description"],
        )
        else fallback
      )

  return details
