from groq import Groq
from dotenv import load_dotenv
import os
import json

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def generate_podcast_mode(report, sources):
    source_text = ""

    for source in sources:
        source_text += f"\n\n[SOURCE {source['id']}]\n{source['text']}"

    prompt = f"""
You are REMA's Podcast Mode.

Convert the research into a short, engaging podcast-style script.

Return ONLY valid JSON in this exact format:

{{
  "title": "podcast title",
  "duration": "estimated duration",
  "intro": "short podcast intro",
  "segments": [
    {{
      "heading": "segment heading",
      "script": "conversational explanation"
    }}
  ],
  "closing": "short closing"
}}

Rules:
- Use ONLY the report and sources.
- Keep it conversational but intelligent.
- Do not invent facts.
- Make it sound like a calm research podcast.
- Keep it useful, not dramatic.

REPORT:
{report}

SOURCES:
{source_text}
"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {"role": "system", "content": "You create podcast scripts from research."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.4
    )

    content = response.choices[0].message.content

    try:
        return json.loads(content)
    except Exception:
        return {
            "title": "Podcast Mode parsing failed",
            "duration": "Unknown",
            "intro": "The model did not return valid JSON.",
            "segments": [
                {
                    "heading": "Raw Output",
                    "script": content
                }
            ],
            "closing": "Try again with a shorter source."
        }