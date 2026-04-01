from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def compute_similarity(cos, pos):
  if not cos or not pos:
    return []

  docs = [str(item or "") for item in cos] + [str(item or "") for item in pos]
  vectorizer = TfidfVectorizer(stop_words="english")
  tfidf_matrix = vectorizer.fit_transform(docs)

  co_vecs = tfidf_matrix[: len(cos)]
  po_vecs = tfidf_matrix[len(cos) :]
  return cosine_similarity(co_vecs, po_vecs)
