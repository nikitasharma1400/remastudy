"use client";

import { useState } from "react";
import axios from "axios";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
} from "reactflow";
import "reactflow/dist/style.css";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

type Source = { id: number; text: string };

type Verification = {
  claim: string;
  status: string;
  confidence: string;
  evidence: string;
  source_ids: number[];
};

type Contradiction = {
  topic: string;
  source_a: number;
  source_b: number;
  claim_a: string;
  claim_b: string;
  severity: string;
  explanation: string;
};

type FounderOpportunity = {
  title: string;
  problem: string;
  solution: string;
  target_users: string;
  monetization: string;
  difficulty: string;
  why_now: string;
};

type FounderMode = {
  market_summary: string;
  opportunities: FounderOpportunity[];
  risks: string[];
  best_idea: { title: string; reason: string };
};

type ResearchGraph = {
  nodes: { id: string; label: string; type: string }[];
  edges: { source: string; target: string; label: string }[];
};

type PodcastMode = {
  title: string;
  duration: string;
  intro: string;
  segments: { heading: string; script: string }[];
  closing: string;
};

export default function Home() {
  const [sourceType, setSourceType] = useState("url");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [report, setReport] = useState("");
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(false);

  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [verifying, setVerifying] = useState(false);

  const [contradictions, setContradictions] = useState<Contradiction[]>([]);
  const [checkingContradictions, setCheckingContradictions] = useState(false);

  const [founderMode, setFounderMode] = useState<FounderMode | null>(null);
  const [generatingFounderMode, setGeneratingFounderMode] = useState(false);

  const [researchGraph, setResearchGraph] = useState<ResearchGraph | null>(null);
  const [generatingGraph, setGeneratingGraph] = useState(false);

  const [podcastMode, setPodcastMode] = useState<PodcastMode | null>(null);
  const [generatingPodcast, setGeneratingPodcast] = useState(false);

  async function handleProcess() {
    setLoading(true);
    setReport("");
    setSources([]);
    setVerifications([]);
    setContradictions([]);
    setFounderMode(null);
    setResearchGraph(null);
    setPodcastMode(null);

    const formData = new FormData();
    formData.append("source_type", sourceType);
    if (url) formData.append("url", url);
    if (file) formData.append("file", file);

    try {
      const res = await axios.post(`${BACKEND_URL}/process`, formData);
      setReport(res.data.report);
      setSources(res.data.sources || []);
    } catch (error: any) {
      console.error("FULL ERROR:", error);
      setReport(
        error.response?.data?.detail ||
          error.message ||
          "Something went wrong."
      );
    }

    setLoading(false);
  }

  async function handleVerifyClaims() {
    if (!report || sources.length === 0) return;
    setVerifying(true);
    setVerifications([]);

    try {
      const res = await axios.post(`${BACKEND_URL}/verify-claims`, {
        report,
        sources,
      });
      setVerifications(res.data.verifications || []);
    } catch (error: any) {
      setVerifications([
        {
          claim: "Something went wrong while verifying.",
          status: "Error",
          confidence: "Low",
          evidence: error.message || "Check backend terminal.",
          source_ids: [],
        },
      ]);
    }

    setVerifying(false);
  }

  async function handleDetectContradictions() {
    if (!report || sources.length === 0) return;
    setCheckingContradictions(true);
    setContradictions([]);

    try {
      const res = await axios.post(`${BACKEND_URL}/detect-contradictions`, {
        report,
        sources,
      });
      setContradictions(res.data.contradictions || []);
    } catch (error: any) {
      setContradictions([
        {
          topic: "Something went wrong",
          source_a: 0,
          source_b: 0,
          claim_a: "",
          claim_b: "",
          severity: "Low",
          explanation: error.message || "Check backend terminal.",
        },
      ]);
    }

    setCheckingContradictions(false);
  }

  async function handleFounderMode() {
    if (!report || sources.length === 0) return;
    setGeneratingFounderMode(true);
    setFounderMode(null);

    try {
      const res = await axios.post(`${BACKEND_URL}/founder-mode`, {
        report,
        sources,
      });
      setFounderMode(res.data.founder_mode);
    } catch (error: any) {
      setFounderMode({
        market_summary: "Something went wrong while generating Founder View.",
        opportunities: [],
        risks: [error.message || "Check backend terminal."],
        best_idea: {
          title: "Error",
          reason: "Founder View could not be generated.",
        },
      });
    }

    setGeneratingFounderMode(false);
  }

  async function handleResearchGraph() {
    if (!report || sources.length === 0) return;
    setGeneratingGraph(true);
    setResearchGraph(null);

    try {
      const res = await axios.post(`${BACKEND_URL}/research-graph`, {
        report,
        sources,
      });
      setResearchGraph(res.data.graph);
    } catch {
      setResearchGraph({
        nodes: [{ id: "1", label: "Map failed", type: "main" }],
        edges: [],
      });
    }

    setGeneratingGraph(false);
  }

  async function handlePodcastMode() {
    if (!report || sources.length === 0) return;
    setGeneratingPodcast(true);
    setPodcastMode(null);

    try {
      const res = await axios.post(`${BACKEND_URL}/podcast-mode`, {
        report,
        sources,
      });
      setPodcastMode(res.data.podcast_mode);
    } catch (error: any) {
      setPodcastMode({
        title: "Podcast Script failed",
        duration: "Unknown",
        intro: error.message || "Check backend terminal.",
        segments: [],
        closing: "Try again after checking the backend.",
      });
    }

    setGeneratingPodcast(false);
  }

  const flowNodes: Node[] =
    researchGraph?.nodes?.map((node, index) => ({
      id: node.id,
      position: { x: (index % 4) * 230, y: Math.floor(index / 4) * 150 },
      data: { label: node.label },
      style: {
        background: "#18181b",
        color: "white",
        border: "1px solid #3f3f46",
        borderRadius: 18,
        padding: 14,
        width: 180,
      },
    })) || [];

  const flowEdges: Edge[] =
    researchGraph?.edges?.map((edge, index) => ({
      id: `e-${index}`,
      source: edge.source,
      target: edge.target,
      label: edge.label,
      animated: true,
      style: { stroke: "#71717a" },
      labelStyle: { fill: "#d4d4d8", fontSize: 12 },
    })) || [];

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#27272a_0,#09090b_38%,#000_100%)] text-white px-6 py-10">
      <section className="max-w-6xl mx-auto">
        <div className="mb-10">
          <p className="text-sm text-zinc-500 mb-3">AI research workspace</p>
          <h1 className="text-6xl font-black tracking-tight mb-3">REMA</h1>
          <p className="text-zinc-400 text-lg">Your research partner.</p>
        </div>

        <div className="max-w-3xl bg-zinc-950/70 border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-5">
          <select
            value={sourceType}
            onChange={(e) => setSourceType(e.target.value)}
            className="w-full p-3 rounded-2xl bg-zinc-900 border border-zinc-700"
          >
            <option value="url">URL</option>
            <option value="youtube">YouTube</option>
            <option value="pdf">PDF</option>
          </select>

          {(sourceType === "url" || sourceType === "youtube") && (
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste your source here"
              className="w-full p-3 rounded-2xl bg-zinc-900 border border-zinc-700"
            />
          )}

          {sourceType === "pdf" && (
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full p-3 rounded-2xl bg-zinc-900 border border-zinc-700"
            />
          )}

          <button
            onClick={handleProcess}
            disabled={loading}
            className="px-7 py-3 bg-white text-black rounded-2xl font-bold disabled:opacity-60 hover:bg-zinc-200 transition"
          >
            {loading ? "Reading sources..." : "Start Research"}
          </button>

          {loading && (
            <p className="text-sm text-zinc-500">
              REMA is building your research workspace...
            </p>
          )}
        </div>

        {report && (
          <section className="mt-10 max-w-5xl">
            <h2 className="text-2xl font-bold mb-4">Research Report</h2>
            <div className="bg-zinc-950/80 border border-zinc-800 rounded-3xl p-6 whitespace-pre-wrap leading-7 shadow-xl">
              {report}
            </div>
          </section>
        )}

        {report && sources.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-3">
            <ActionButton
              onClick={handleVerifyClaims}
              disabled={verifying}
              label={verifying ? "Verifying..." : "Verify"}
              primary
            />
            <ActionButton
              onClick={handleDetectContradictions}
              disabled={checkingContradictions}
              label={checkingContradictions ? "Detecting..." : "Detect Conflicts"}
            />
            <ActionButton
              onClick={handleFounderMode}
              disabled={generatingFounderMode}
              label={generatingFounderMode ? "Thinking..." : "Founder View"}
            />
            <ActionButton
              onClick={handleResearchGraph}
              disabled={generatingGraph}
              label={generatingGraph ? "Mapping..." : "Map Ideas"}
            />
            <ActionButton
              onClick={handlePodcastMode}
              disabled={generatingPodcast}
              label={generatingPodcast ? "Writing..." : "Podcast Script"}
            />
          </div>
        )}

        {podcastMode && (
          <Section title="Podcast Script">
            <Card>
              <p className="text-sm text-zinc-500 mb-2">Title</p>
              <h3 className="text-xl font-bold mb-3">{podcastMode.title}</h3>
              <p className="text-sm text-zinc-500 mb-2">Estimated Duration</p>
              <p>{podcastMode.duration}</p>
            </Card>
            <Card>
              <p className="text-sm text-zinc-500 mb-2">Intro</p>
              <p className="leading-7">{podcastMode.intro}</p>
            </Card>
            {podcastMode.segments?.map((segment, index) => (
              <Card key={index}>
                <h3 className="text-lg font-bold mb-3">{segment.heading}</h3>
                <p className="leading-7 whitespace-pre-wrap">
                  {segment.script}
                </p>
              </Card>
            ))}
            <Card>
              <p className="text-sm text-zinc-500 mb-2">Closing</p>
              <p className="leading-7">{podcastMode.closing}</p>
            </Card>
          </Section>
        )}

        {researchGraph && (
          <Section title="Idea Map">
            <div className="h-[520px] bg-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden">
              <ReactFlow nodes={flowNodes} edges={flowEdges} fitView>
                <Background />
                <Controls />
                <MiniMap />
              </ReactFlow>
            </div>
          </Section>
        )}

        {founderMode && (
          <Section title="Founder View">
            <Card>
              <p className="text-sm text-zinc-500 mb-2">Market Summary</p>
              <p className="leading-7">{founderMode.market_summary}</p>
            </Card>

            {founderMode.opportunities?.map((item, index) => (
              <Card key={index}>
                <div className="flex justify-between gap-4 mb-3">
                  <h3 className="text-xl font-bold">{item.title}</h3>
                  <p className="text-sm text-zinc-500">{item.difficulty}</p>
                </div>
                <Info label="Problem" value={item.problem} />
                <Info label="Solution" value={item.solution} />
                <Info label="Target Users" value={item.target_users} />
                <Info label="Monetization" value={item.monetization} />
                <Info label="Why Now" value={item.why_now} />
              </Card>
            ))}

            {founderMode.best_idea && (
              <Card>
                <p className="text-sm text-zinc-500 mb-2">Best Idea</p>
                <h3 className="text-xl font-bold mb-2">
                  {founderMode.best_idea.title}
                </h3>
                <p className="leading-7">{founderMode.best_idea.reason}</p>
              </Card>
            )}

            {founderMode.risks?.length > 0 && (
              <Card>
                <p className="text-sm text-zinc-500 mb-3">Risks</p>
                <ul className="list-disc list-inside space-y-2">
                  {founderMode.risks.map((risk, index) => (
                    <li key={index}>{risk}</li>
                  ))}
                </ul>
              </Card>
            )}
          </Section>
        )}

        {verifications.length > 0 && (
          <Section title="Verification">
            {verifications.map((item, index) => (
              <Card key={index}>
                <div className="flex justify-between mb-3">
                  <p className="font-bold">{item.status}</p>
                  <p className="text-sm text-zinc-500">{item.confidence}</p>
                </div>
                <p className="mb-3">{item.claim}</p>
                <p className="text-sm text-zinc-400 leading-6">
                  {item.evidence}
                </p>
                {item.source_ids?.length > 0 && (
                  <p className="text-xs text-zinc-500 mt-3">
                    Sources: {item.source_ids.join(", ")}
                  </p>
                )}
              </Card>
            ))}
          </Section>
        )}

        {contradictions.length > 0 && (
          <Section title="Conflicts">
            {contradictions.map((item, index) => (
              <Card key={index}>
                <div className="flex justify-between mb-3">
                  <p className="font-bold">{item.topic}</p>
                  <p className="text-sm text-zinc-500">{item.severity}</p>
                </div>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <MiniClaim
                    title={`Source ${item.source_a}`}
                    text={item.claim_a}
                  />
                  <MiniClaim
                    title={`Source ${item.source_b}`}
                    text={item.claim_b}
                  />
                </div>
                <p className="text-sm text-zinc-400 leading-6">
                  {item.explanation}
                </p>
              </Card>
            ))}
          </Section>
        )}

        {sources.length > 0 && (
          <Section title="Sources">
            {sources.map((source) => (
              <Card key={source.id}>
                <p className="text-sm text-zinc-500 mb-2">
                  Source {source.id}
                </p>
                <p className="leading-7">{source.text}</p>
              </Card>
            ))}
          </Section>
        )}
      </section>
    </main>
  );
}

function ActionButton({ label, onClick, disabled, primary = false }: any) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={
        primary
          ? "px-6 py-3 bg-white text-black rounded-2xl font-bold disabled:opacity-50 hover:bg-zinc-200 transition"
          : "px-6 py-3 bg-zinc-900 text-white border border-zinc-700 rounded-2xl font-bold disabled:opacity-50 hover:bg-zinc-800 transition"
      }
    >
      {label}
    </button>
  );
}

function Section({ title, children }: any) {
  return (
    <section className="mt-8 max-w-5xl">
      <h2 className="text-2xl font-bold mb-4">{title}</h2>
      <div className="grid gap-4">{children}</div>
    </section>
  );
}

function Card({ children }: any) {
  return (
    <div className="bg-zinc-950/80 border border-zinc-800 rounded-3xl p-5 shadow-xl">
      {children}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-4">
      <p className="text-sm text-zinc-500 mb-1">{label}</p>
      <p className="text-zinc-200">{value}</p>
    </div>
  );
}

function MiniClaim({ title, text }: { title: string; text: string }) {
  return (
    <div className="bg-black/40 border border-zinc-800 rounded-2xl p-4">
      <p className="text-xs text-zinc-500 mb-2">{title}</p>
      <p className="text-sm text-zinc-300">{text}</p>
    </div>
  );
}