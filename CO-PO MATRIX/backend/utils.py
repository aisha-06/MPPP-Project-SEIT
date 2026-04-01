import re
import json

def clean_json(text):
    match = re.search(r"\{.*\}", text, re.DOTALL)
    return match.group() if match else "{}"


def improve_explanation(co, po, score):
    if score == 3:
        return f"{co} strongly contributes to {po} through direct measurable outcomes."
    elif score == 2:
        return f"{co} moderately supports {po} with partial alignment."
    elif score == 1:
        return f"{co} slightly relates to {po} indirectly."
    else:
        return f"{co} has no meaningful relation to {po}."