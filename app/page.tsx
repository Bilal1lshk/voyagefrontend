"use client";

import { FormEvent, useState } from "react";

type TripResponse = {
  itinerary: string;
  flight_result: string;
  hotel_result: string;
  llm_calls: number;
};

const GITHUB_REPOSITORY = "https://github.com/Bilal1lshk";
const GITHUB_PROFILE = "https://github.com/Bilal1lshk";
const LINKEDIN_PROFILE = "https://www.linkedin.com/in/bilal-ahmad-439680343";

function scrollToPlanner() {
  document.getElementById("planner")?.scrollIntoView({ behavior: "smooth" });
}

function Itinerary({ text }: { text: string }) {
  const sectionNames = new Set([
    "Trip Overview",
    "Day-by-Day Itinerary",
    "Flight Information",
    "Hotel Information",
    "Important Notes",
  ]);

  return (
    <div className="space-y-1">
      {text.split("\n").map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={index} className="h-3" />;
        if (sectionNames.has(trimmed)) {
          return (
            <h3 key={index} className="pt-4 text-xl font-semibold text-slate-950">
              {trimmed}
            </h3>
          );
        }
        return (
          <p key={index} className="leading-7 text-slate-700">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

function Planner() {
  const [query, setQuery] = useState(
    "Lahore to Istanbul, 9 days, budget $600",
  );
  const [response, setResponse] = useState<TripResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function planTrip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResponse(null);

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL ??
        (process.env.NODE_ENV === "production"
          ? "https://voyage-ten-zeta.vercel.app"
          : "http://127.0.0.1:8000");
      const result = await fetch(`${apiUrl}/api/trips`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          user_id: "user_123",
          trip_id: "trip_1",
        }),
      });

      if (!result.ok) {
        const body = await result.json();
        throw new Error(body.detail ?? "Unable to plan trip");
      }
      setResponse(await result.json());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to plan trip",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="planner" className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-[1100px] px-5">
        <div className="mb-8">
          <p className="text-sm font-semibold text-blue-600">Live planner</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            Build an itinerary
          </h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <form onSubmit={planTrip} className="space-y-4">
                <label
                  htmlFor="trip-query"
                  className="block text-sm font-medium text-slate-700"
                >
                  Trip details
                </label>
                <textarea
                  id="trip-query"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  rows={7}
                  className="w-full resize-none rounded-xl border border-slate-300 p-3.5 text-sm leading-6 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  required
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Planning your trip..." : "Create itinerary"}
                </button>
              </form>
            </div>
          </aside>

          <div className="min-w-0">
            {loading && (
              <div
                role="status"
                className="flex min-h-72 items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center"
              >
                <div>
                  <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                  <p className="mt-4 font-medium text-slate-800">
                    Planning your route
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Searching flights and hotels, then building your itinerary.
                  </p>
                </div>
              </div>
            )}

            {!loading && !response && !error && (
              <div className="flex min-h-72 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <div>
                  <p className="font-medium text-slate-700">
                    Your itinerary will appear here
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Edit the prompt or use it as is.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {response && (
              <div className="space-y-5">
                <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                  <div className="mb-6 border-b border-slate-100 pb-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
                      Your itinerary
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                      Trip plan
                    </h3>
                  </div>
                  <Itinerary text={response.itinerary} />
                </article>

                <details className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <summary className="cursor-pointer px-6 py-5 font-medium">
                    Search details
                    <span className="ml-2 text-sm font-normal text-slate-500">
                      Flight feed and hotel sources
                    </span>
                  </summary>
                  <SourceDetails
                    flightResult={response.flight_result}
                    hotelResult={response.hotel_result}
                  />
                </details>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function SourceDetails({
  flightResult,
  hotelResult,
}: {
  flightResult: string;
  hotelResult: string;
}) {
  return (
    <div className="grid gap-4 border-t border-slate-100 p-6 md:grid-cols-2">
      <SourcePanel title="Flight feed" value={flightResult} />
      <SourcePanel title="Hotel sources" value={hotelResult} />
    </div>
  );
}

function SourcePanel({ title, value }: { title: string; value: string }) {
  let entries: unknown[] = [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) entries = parsed;
  } catch {
    entries = [];
  }

  return (
    <div className="min-w-0">
      <h4 className="mb-3 font-semibold">{title}</h4>
      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">
          No structured results were available.
        </p>
      ) : (
        <div className="max-h-72 space-y-2 overflow-auto">
          {entries.slice(0, 8).map((entry, index) => {
            if (!entry || typeof entry !== "object") return null;
            const fields = Object.entries(entry as Record<string, unknown>)
              .filter(([, fieldValue]) => fieldValue !== null && fieldValue !== "")
              .slice(0, 6);
            return (
              <div
                key={index}
                className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600"
              >
                {fields.map(([key, fieldValue]) => (
                  <p key={key}>
                    <span className="font-medium text-slate-800">
                      {key.replaceAll("_", " ")}:
                    </span>{" "}
                    {typeof fieldValue === "object"
                      ? JSON.stringify(fieldValue)
                      : String(fieldValue)}
                  </p>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const steps = [
  ["Flights agent", "Finds available flight options for the route."],
  ["Hotels agent", "Collects relevant stay and accommodation sources."],
  ["Itinerary agent", "Turns trip details into a day-by-day plan."],
  ["Final summary", "Condenses the plan into clear next steps."],
];

const features = [
  ["Multi-agent workflow", "Specialized agents work together on one request."],
  ["Saved trips per user", "Threaded checkpointer state keeps trips organized."],
  ["Budget-aware plans", "Plans account for the budget included in your prompt."],
  ["Fast results", "One focused interface for search and planning."],
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-slate-950">
      <nav className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between px-5">
          <a href="#" className="text-lg font-semibold tracking-tight">
            Voyage
          </a>
          <div className="hidden items-center gap-7 text-sm text-slate-600 md:flex">
            <a className="transition hover:text-slate-950" href="#how-it-works">
              How it works
            </a>
            <a className="transition hover:text-slate-950" href="#tech">
              Tech
            </a>
            <a className="transition hover:text-slate-950" href="#planner">
              Try it
            </a>
          </div>
          <button
            type="button"
            onClick={scrollToPlanner}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Try the planner
          </button>
        </div>
      </nav>

      <header className="border-b border-slate-100">
        <div className="mx-auto max-w-[1100px] px-5 py-20 sm:py-28">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-blue-600">
              AI-powered travel planning
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
              Plan your trip in seconds with AI
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Tell Voyage your route, days and budget. Get flights, hotels and
              a day-by-day itinerary.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={scrollToPlanner}
                className="rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Plan a trip
              </button>
              <a
                href={GITHUB_REPOSITORY}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-slate-300 px-5 py-3.5 text-center text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
              >
                View on GitHub
              </a>
            </div>
          </div>
        </div>
      </header>

      <Planner />

      <section id="how-it-works" className="scroll-mt-20 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-[1100px] px-5">
          <h2 className="text-3xl font-semibold tracking-tight">How it works</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([title, description], index) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <span className="text-sm font-semibold text-blue-600">
                  0{index + 1}
                </span>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1100px] px-5">
          <h2 className="text-3xl font-semibold tracking-tight">Built for useful plans</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {features.map(([title, description]) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200 p-6"
              >
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="tech" className="scroll-mt-20 border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1100px] px-5 py-8">
          <p className="mb-5 text-sm font-semibold text-slate-500">Tech stack</p>
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-slate-700">
            <span>Next.js</span>
            <span>LangGraph</span>
            <span>Groq</span>
            <span>Tavily</span>
            <span>PostgreSQL</span>
            <span>Python</span>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1100px] px-5">
          <div className="rounded-2xl border border-slate-200 p-7 sm:p-9">
            <p className="text-sm font-semibold text-blue-600">Built by</p>
            <h2 className="mt-3 text-2xl font-semibold">
              Bilal Ahmad, Full Stack AI Developer
            </h2>
            <div className="mt-6 flex gap-5 text-sm font-semibold">
              <a
                href={LINKEDIN_PROFILE}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:text-blue-700"
              >
                LinkedIn
              </a>
              <a
                href={GITHUB_PROFILE}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:text-blue-700"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200">
        <div className="mx-auto max-w-[1100px] px-5 py-6 text-sm text-slate-500">
          Voyage. AI-powered trip planning.
        </div>
      </footer>
    </main>
  );
}
