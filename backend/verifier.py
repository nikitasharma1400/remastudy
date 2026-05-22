from groq import Groq
from dotenv import load_dotenv
import os
import json

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def verify_claims(report, sources):
    source_text = ""

    for source in sources:
        source_text += f"\n\n[SOURCE {source['id']}]\n{source['text']}"

    prompt = f"""
You are REMA's claim verification system.

Your job:
Extract 5-8 important claims from the report and verify each claim using ONLY the provided sources.

Return ONLY valid JSON in this exact format:

[
  {{
    "claim": "claim text",
    "status": "Supported / Partially Supported / Not Found / Contradicted",
    "confidence": "High / Medium / Low",
    "evidence": "short explanation with source number like [1]",
    "source_ids": [1, 2]
  }}
]

Rules:
- Do not use outside knowledge.
- If source does not clearly prove the claim, mark Not Found.
- If source partly supports it, mark Partially Supported.
- If source disagrees, mark Contradicted.

REPORT:
{report}

SOURCES:
{source_text}
"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {"role": "system", "content": "You verify claims strictly using provided sources."},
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
                "claim": "Verification parsing failed",
                "status": "Error",
                "confidence": "Low",
                "evidence": content,
                "source_ids": []
            }
        ]