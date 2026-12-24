import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useId } from "react";
// // Move your PRIVACY_POLICY_HTML string here and export it
// import { PRIVACY_POLICY_HTML } from "../../data/budget-audit-privacy";

// Budget Audit palette: pink #FF6B9D, sky #7DD3FC, violet #A78BFA
const REPO = "https://github.com/VictorCodebase/Budget_Audit";
const BLOB = `${REPO}/blob/main`;
const STORE = "https://apps.microsoft.com/detail/9PC8TC44LR2D";

const SECTIONS = [
	["at-a-glance", "At a Glance"],
	["product", "The Product"],
	["architecture", "Architecture"],
	["decisions", "Design Decisions"],
	["next-steps", "Next Steps"],
	["contributing", "Contributing"],
	["privacy", "Privacy Notice"],
];

const SKILLS = [
	["Flutter app architecture", "Multi-platform app with Provider, go_router and responsive feature screens"],
	["Domain-oriented Dart", "A pure Dart core for parsing, money, reconciliation, reports and insights"],
	["Data engineering", "Drift and SQLite, schema migrations, DAOs and a v1 data migrator"],
	["Extensible import pipeline", "PDF, CSV and OFX through one rule engine, with duplicate detection"],
	["Quality practices", "Unit, widget and golden tests across the app and packages"],
	["Product and UI craft", "Onboarding, reusable components, light and dark themes"],
];

const SYSTEM = `flowchart LR
  UI[lib/v2<br/>screens and services] --> Data[ba_data<br/>Drift and SQLite]
  UI --> Core[ba_core<br/>pure Dart domain]
  Data --> Core
  UI --> Adapter[PDF adapter]
  Rules[assets/rules<br/>JSON] --> Core`;

const IMPORT = `flowchart LR
  F[PDF, CSV, OFX] --> E[Extractor]
  E --> R[Rule engine]
  R --> C[Reconciler<br/>full, partial, none]
  C --> I[Import service<br/>deduplicates]
  I --> DB[(SQLite)]
  DB --> B[Report builder]`;

const CUTOVER = `flowchart LR
  O[v2 opens] --> F{v1 database found?}
  F -->|no| S[Start fresh]
  F -->|yes| B[Timestamped backup]
  B --> M[Read-only, repeatable migration]
  M --> S`;

const KEYS = `flowchart TD
  DEK[Random AES-256 data key]
  DEK --> P[Locked by password]
  DEK --> R[Locked by recovery phrase]
  DEK --> D[Locked for each device]
  P & R & D --> S[(Server stores locked copies only)]`;

const SYNC = `sequenceDiagram
  participant A as Device A
  participant S as Supabase
  participant B as Device B
  A->>S: commit ciphertext (base v4)
  S-->>A: v5
  B->>S: commit ciphertext (base v4)
  S-->>B: version conflict
  B->>S: download v5
  B->>B: decrypt and merge
  B->>S: commit (base v5)
  S-->>B: v6`;

const DECISIONS = [
	["Rules are data", "One engine reads JSON rules, so a new layout is not a new parser class.", "The rule format is deliberately limited."],
	["Reconcile every import", "A wrong parse should fail loudly, not skew totals.", "Not every format allows a row-by-row check."],
	["Pure Dart core", "Domain logic is testable without Flutter or a database.", "More package boundaries to maintain."],
	["Integer minor units", "Money never picks up floating-point error.", "Conversion happens at every boundary."],
	["Immutable budgets", "Editing creates a new version, so history stays true.", "Reports must resolve which version applied."],
	["Derive totals on read", "No stored total can drift from its transactions.", "Reports do more work."],
];

function Mermaid({ chart, caption }) {
	const id = "m" + useId().replace(/:/g, "");
	const [svg, setSvg] = useState("");
	useEffect(() => {
		import("mermaid")
			.then(async ({ default: mermaid }) => {
				mermaid.initialize({
					startOnLoad: false,
					theme: "base",
					themeVariables: { primaryColor: "#FFF1F7", primaryBorderColor: "#FF6B9D", primaryTextColor: "#1F1F1F", lineColor: "#A78BFA", secondaryColor: "#E0F2FE" },
				});
				setSvg((await mermaid.render(id, chart)).svg);
			})
			.catch(() => {});
	}, [chart, id]);
	return (
		<figure className="bg-white border border-gray-200 rounded-lg p-5">
			<div className="overflow-x-auto">
				{svg ? <div dangerouslySetInnerHTML={{ __html: svg }} /> : <pre className="text-xs">{chart}</pre>}
			</div>
			<figcaption className="text-xs text-gray-500 italic mt-3">{caption}</figcaption>
		</figure>
	);
}

function Section({ id, title, children }) {
	return (
		<section id={id} className="scroll-mt-28 space-y-6">
			<div className="flex items-center justify-between">
				<h2 className="text-2xl font-bold text-gray-900 border-b pb-2 flex-1">{title}</h2>
				<button
					onClick={() => navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#${id}`)}
					className="text-gray-400 hover:text-pink-600 transition-colors text-sm px-3 py-1 rounded hover:bg-gray-100"
					title="Copy link to this section"
				>
					🔗 Copy Link
				</button>
			</div>
			{children}
		</section>
	);
}

const H3 = ({ children }) => <h3 className="font-semibold text-xl text-gray-800">{children}</h3>;

const Code = ({ children }) => (
	<pre className="overflow-x-auto bg-gray-900 text-gray-100 rounded-lg p-4 text-sm"><code>{children}</code></pre>
);

const Shot = ({ src, alt }) => (
	<div className="relative w-full h-72 bg-gray-200 rounded-lg border-2 border-dashed border-gray-300 overflow-hidden">
		<Image src={src} alt={alt} fill className="object-contain p-2" />
	</div>
);

export default function BudgetAuditDocs() {
	const [activeSection, setActiveSection] = useState("");

	useEffect(() => {
		const handleScroll = () => {
			let current = "";
			document.querySelectorAll("section[id]").forEach((s) => {
				if (window.scrollY >= s.offsetTop - 150) current = s.id;
			});
			setActiveSection(current);
		};
		window.addEventListener("scroll", handleScroll);
		return () => window.removeEventListener("scroll", handleScroll);
	}, []);

	return (
		<div className="min-h-screen bg-gray-50 text-gray-800 font-sans selection:bg-pink-100">
			<Head>
				<title>Budget Audit | Documentation</title>
				<meta name="description" content="Product, architecture and contributor documentation for Budget Audit." />
			</Head>

			<header className="bg-white border-b border-gray-200 sticky top-0 z-50">
				<div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
					<div className="flex items-center gap-3">
						<Link href="/" className="font-bold text-xl text-pink-600 hover:opacity-80">VictorCodebase</Link>
						<span className="text-gray-300">/</span>
						<span className="font-semibold text-gray-700">Budget Audit Docs</span>
					</div>
					<span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-500">v1.1.0</span>
				</div>
			</header>

			<div className="max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row gap-12">
				<aside className="hidden lg:block w-64 flex-shrink-0">
					<nav className="sticky top-24 space-y-1">
						<p className="uppercase text-xs font-bold text-gray-400 mb-4 tracking-wider">Contents</p>
						{SECTIONS.map(([id, name]) => (
							<a
								key={id}
								href={`#${id}`}
								className={`block px-3 py-2 text-sm font-medium rounded-md transition-colors ${
									activeSection === id ? "bg-pink-50 text-pink-700 border-l-4 border-[#FF6B9D]" : "text-gray-600 hover:bg-gray-100"
								}`}
							>
								{name}
							</a>
						))}
					</nav>
				</aside>

				<main className="flex-1 min-w-0 max-w-4xl space-y-16">
					<div className="space-y-4">
						<h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Budget Audit</h1>
						<p className="text-lg text-gray-600 leading-relaxed">
							A Flutter app that turns bank and M-Pesa statements into a clear view of spending versus
							budget. It cut my own budgeting time from <strong>3 hours to 20 minutes</strong>.
						</p>
						<div className="flex flex-wrap gap-3 text-sm font-semibold">
							<a href={STORE} className="px-4 py-2 rounded-lg bg-[#FF6B9D] text-gray-900">Windows: Microsoft Store</a>
							<a href={`${REPO}/releases`} className="px-4 py-2 rounded-lg bg-white border border-gray-300">Linux, Android, Windows downloads</a>
							<a href={REPO} className="px-4 py-2 rounded-lg bg-white border border-gray-300">Source code</a>
						</div>
						<p className="text-sm text-gray-500">Flatpak, MSIX, EXE, ZIP, and APK for ARM v7 and v8.</p>
						<div className="relative w-full h-64 rounded-lg overflow-hidden bg-gradient-to-r from-[#FFF1F7] via-[#FCE7F3] to-[#E0F2FE]">
							<Image src="/budget-audit/documentation-banner.png" alt="Budget Audit application" fill priority className="object-contain p-2" />
						</div>
					</div>

					<Section id="at-a-glance" title="A. At a Glance">
						<div className="grid md:grid-cols-2 gap-4">
							{SKILLS.map(([skill, evidence]) => (
								<div key={skill} className="bg-white border border-gray-200 rounded-lg p-4">
									<h3 className="font-bold text-gray-800">{skill}</h3>
									<p className="text-sm text-gray-600 mt-2">{evidence}</p>
								</div>
							))}
						</div>
						<div className="bg-sky-50 border-l-4 border-[#7DD3FC] p-4 rounded-r text-sm">
							<strong>Status:</strong> v1.1.0 is the stable release. v2 is in alpha (2.0.0-alpha.5), with
							platform validation in progress. Accounts and encrypted sync are not built yet.
						</div>
					</Section>

					<Section id="product" title="B. The Product">
						<p className="text-gray-600">
							Budget Audit answers one question: where did my money go, and how does it compare with my
							budget? You set a budget, import statements, confirm suggested categories and review the
							result. Statements are processed on your device.
						</p>
						<div className="grid md:grid-cols-2 gap-4">
							<Shot src="/budget-audit/document-ingestion.png" alt="Statement import in v1" />
							<Shot src="/budget-audit/extracted-widget.png" alt="Transaction review in v1" />
						</div>
						<p className="text-xs text-gray-500 italic">Screenshots show v1.</p>
					</Section>

					<Section id="architecture" title="C. Architecture (v2 alpha)">
						<p className="text-gray-600">
							Dependencies point one way: app, then data, then core. The core never imports Flutter or
							the database, and the PDF library stays behind an adapter.
						</p>
						<Mermaid chart={SYSTEM} caption="Package boundaries." />
						<H3>Statement import</H3>
						<p className="text-gray-600">
							Receipt numbers and OFX transaction IDs identify transactions already imported. Incoming
							money helps check the balance, then is dropped.
						</p>
						<Mermaid chart={IMPORT} caption="One pipeline for every supported format." />
						<H3>Keeping v1 users&apos; data</H3>
						<Mermaid chart={CUTOVER} caption="The v1 database is never opened for writing." />
						<p className="text-gray-600">
							The full map is in <a href={`${BLOB}/ARCHITECTURE.md`} className="text-pink-700 underline">ARCHITECTURE.md</a>,
							which describes the target design, including parts still to be built.
						</p>
					</Section>

					<Section id="decisions" title="D. Design Decisions">
						<div className="overflow-x-auto bg-white border border-gray-200 rounded-lg">
							<table className="w-full min-w-[36rem] text-sm text-left">
								<thead className="bg-gray-100"><tr><th className="p-3">Decision</th><th className="p-3">Why</th><th className="p-3">Cost</th></tr></thead>
								<tbody>
									{DECISIONS.map((row) => (
										<tr key={row[0]} className="border-t align-top">
											{row.map((cell) => <td key={cell} className="p-3">{cell}</td>)}
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</Section>

					<Section id="next-steps" title="E. Next Steps">
						<div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r text-sm text-yellow-800">
							Planned design. None of this section is available in the app yet.
						</div>
						<H3>Accounts and encryption</H3>
						<p className="text-gray-600">
							Signing in will prove who you are, but only your own key will unlock your data. Changing a
							password will not require re-encrypting it. Losing every unlock method will lose the data.
						</p>
						<Mermaid chart={KEYS} caption="Envelope encryption." />
						<H3>Multi-device sync</H3>
						<p className="text-gray-600">
							There is no custom server: Supabase provides sign-in, access rules and storage. Stale
							writes are rejected and merged, and the later edit to a record wins.
						</p>
						<Mermaid chart={SYNC} caption="No silent overwrites." />
						<H3>Later</H3>
						<ul className="list-disc pl-5 text-gray-600 space-y-1">
							<li>Device pairing by QR code, revocation and key rotation.</li>
							<li>Signed parsing-rule updates without an app release.</li>
							<li>After 2.0: budget mates exchange encrypted summary reports, never a shared vault.</li>
						</ul>
					</Section>

					<Section id="contributing" title="F. Contributing">
						<p className="text-gray-600">You need Flutter 3.44.8, Dart 3.12 or later, and Git.</p>
						<Code>{`git clone ${REPO}.git
cd Budget_Audit
flutter pub get
flutter run -d windows   # or -d linux, or a connected device
flutter test`}</Code>
						<p className="text-gray-600">For each package you change, run its checks from that folder:</p>
						<Code>{`cd packages/ba_core
dart analyze
dart test`}</Code>
						<p className="text-gray-600">
							App code lives in <code>lib/v2/</code>, domain logic in <code>packages/ba_core/</code> and
							the schema in <code>packages/ba_data/</code>. The analyzer has known existing findings, so
							report the change for files you touch. Never commit real financial data.
						</p>
						<p>
							<a href={`${BLOB}/CONTRIBUTING.md`} className="text-pink-700 underline">Read CONTRIBUTING.md</a> before opening a pull request.
						</p>
					</Section>

					{/* <Section id="privacy" title="G. Privacy Notice">
						<div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8 max-h-[800px] overflow-y-auto">
							<div className="prose prose-sm max-w-none text-gray-600" dangerouslySetInnerHTML={{ __html: PRIVACY_POLICY_HTML }} />
						</div>
					</Section> */}
				</main>
			</div>
		</div>
	);
}