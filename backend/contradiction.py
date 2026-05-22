from groq import Groq
from dotenv import load_dotenv
import os
import json

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def detect_contradictions(sources):
    source_text = ""

    for source in sources:
        source_text += f"\n\n[SOURCE {source['id']}]\n{source['text']}"

    prompt = f"""
You are REMA's contradiction detection system.

Compare the provided sources and find disagreements, conflicts, uncertainty, or tension between claims.

Return ONLY valid JSON in this exact format:

[
  {{
    "topic": "topic of contradiction",
    "source_a": 1,
    "source_b": 2,
    "claim_a": "what source A says",
    "claim_b": "what source B says",
    "severity": "High / Medium / Low",
    "explanation": "short explanation of the contradiction"
  }}
]

Rules:
- Use ONLY the given sources.
- If there are no contradictions, return [].
- Do not invent conflicts.
- Only mark contradiction if two sources clearly differ, disagree, or create uncertainty.

SOURCES:
{source_text}
"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {"role": "system", "content": "You detect contradictions strictly from provided sources."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.1
    )

    content = response.choices[0].message.content

    try:
        return json.loads(content)
    except Exception:
        return [
            {
                "topic": "Parsing failed",
                "source_a": 0,
                "source_b": 0,
                "claim_a": "",
                "claim_b": "",
                "severity": "Low",
                "explanation": content
            }
        ]