from groq import Groq
from dotenv import load_dotenv
import os
import json

load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def generate_research_graph(report, sources):
    source_text = ""

    for source in sources:
        source_text += f"\n\n[SOURCE {source['id']}]\n{source['text']}"

    prompt = f"""
You are REMA's research graph system.

Create a concept graph from the report and sources.

Return ONLY valid JSON in this exact format:

{{
  "nodes": [
    {{
      "id": "1",
      "label": "Concept name",
      "type": "main / concept / evidence / risk / opportunity"
    }}
  ],
  "edges": [
    {{
      "source": "1",
      "target": "2",
      "label": "relationship"
    }}
  ]
}}

Rules:
- Make 8-12 nodes only.
- Use short labels.
- Edges should show meaningful relationships.
- Use ONLY given report and sources.
- Do not invent unrelated concepts.

REPORT:
{report}

SOURCES:
{source_text}
"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {"role": "system", "content": "You create clean research concept graphs."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.2
    )

    content = response.choices[0].message.content

    try:
        return json.loads(content)
    except Exception:
        return {
            "nodes": [
                {"id": "1", "label": "Graph parsing failed", "type": "main"}
            ],
            "edges": []
        }