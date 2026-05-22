from groq import Groq
from dotenv import load_dotenv
import os
import json

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def generate_founder_mode(report, sources):
    source_text = ""

    for source in sources:
        source_text += f"\n\n[SOURCE {source['id']}]\n{source['text']}"

    prompt = f"""
You are REMA's Founder Mode.

Convert the research into startup/business insights using ONLY the provided report and sources.

Return ONLY valid JSON in this exact format:

{{
  "market_summary": "short summary",
  "opportunities": [
    {{
      "title": "opportunity title",
      "problem": "problem being solved",
      "solution": "possible product solution",
      "target_users": "who would use it",
      "monetization": "how it could make money",
      "difficulty": "Low / Medium / High",
      "why_now": "why this idea matters now"
    }}
  ],
  "risks": [
    "risk 1",
    "risk 2"
  ],
  "best_idea": {{
    "title": "best idea title",
    "reason": "why this is the strongest idea"
  }}
}}

Rules:
- Do not invent facts outside the given material.
- Be practical, founder-like, and sharp.
- Prefer real problems, not gimmicky ideas.
- If the sources are weak, say that clearly.

REPORT:
{report}

SOURCES:
{source_text}
"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {"role": "system", "content": "You generate practical startup insights from research."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.3
    )

    content = response.choices[0].message.content

    try:
        return json.loads(content)
    except Exception:
        return {
            "market_summary": "Founder Mode parsing failed.",
            "opportunities": [],
            "risks": [content],
            "best_idea": {
                "title": "Parsing failed",
                "reason": "The model did not return valid JSON."
            }
        }