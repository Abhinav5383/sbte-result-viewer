import { createMemo, createSignal, Errored, For, Loading, Show } from "solid-js";
import ChevronDown from "~/components/icons/chevron-down";
import { FileTextIcon } from "~/components/icons/lucide";
import { PageMeta } from "~/components/misc/page-meta";
import BouncingDotsLoader from "~/components/ui/loaders/bouncing-dots";
import { Select } from "~/components/ui/select";
import { PYQ_DATA_FILE } from "~/pages/tools/static-data";
import { paths } from "~/routes";
import { groupPapers, type Paper, type SemesterPapers, type YearGroup } from "./utils";

const DEFAULT_BRANCH_CODE = "18"; // CSE

async function loadPapers(): Promise<Paper[]> {
	const res = await fetch(import.meta.env.BASE_URL + PYQ_DATA_FILE);
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	return res.json();
}

export default function PyqPage() {
	const papers = createMemo(loadPapers);
	const [branchCode, setBranchCode] = createSignal(DEFAULT_BRANCH_CODE);

	const branches = createMemo(() => {
		const byCode = new Map<string, string>();
		for (const p of papers())
			if (!byCode.has(p.branch_code)) byCode.set(p.branch_code, p.branch);
		return [...byCode]
			.map(([code, name]) => ({ value: code, label: `${code} · ${name}` }))
			.sort((a, b) => Number(a.value) - Number(b.value));
	});

	const selected = createMemo(() => {
		const code = branches().some((b) => b.value === branchCode())
			? branchCode()
			: branches()[0]?.value;
		return groupPapers(papers().filter((p) => p.branch_code === code))[0];
	});

	return (
		<main class="grid gap-4 content-start px-6 pbe-12">
			<PageMeta
				title="Previous Year Questions | SBTE Results Viewer"
				description="Browse and download SBTE Bihar polytechnic previous year question papers by branch, semester and exam year."
				path={paths.tools.pyq()}
			/>
			<div class="py-4">
				<h1 class="text-3xl font-bold text-normal-fg">Previous Year Questions</h1>
				<p class="text-dim-fg pbs-1">
					Past SBTE exam papers for every branch, grouped by year and semester.
				</p>
			</div>

			<Errored fallback={<Message text="Failed to load data. Please try again later." />}>
				<Loading fallback={<LoadingIndicator />}>
					<div class="max-w-md">
						<label for="pyq-branch">Branch</label>
						<Select
							id="pyq-branch"
							class="w-full"
							value={selected()?.code ?? ""}
							onChange={setBranchCode}
							options={branches()}
						/>
					</div>

					<Show when={selected()}>
						{(group) => (
							<div class="grid gap-4 pbs-2">
								<For each={group().years}>{(year) => <YearCard year={year} />}</For>
							</div>
						)}
					</Show>
				</Loading>
			</Errored>
		</main>
	);
}

function YearCard(props: { year: YearGroup }) {
	return (
		<section class="grid gap-4 p-4 bg-surface border border-border-subtle rounded-lg">
			<h3 class="text-lg font-semibold text-normal-fg">{props.year.year}</h3>

			<Show
				when={props.year.regular.length > 0}
				fallback={<p class="text-sm text-dim-fg">No regular papers for this year.</p>}
			>
				<SemesterList semesters={props.year.regular} />
			</Show>

			<Show when={props.year.supplement.length > 0}>
				<details class="group/supp">
					<summary class="inline-flex items-center gap-1.5 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden text-sm font-medium text-dim-fg hover:text-accent-fg">
						<span class="transition-transform -rotate-90 group-open/supp:rotate-0">
							<ChevronDown />
						</span>
						Supplementary papers
					</summary>
					<div class="pbs-3">
						<SemesterList semesters={props.year.supplement} />
					</div>
				</details>
			</Show>
		</section>
	);
}

function SemesterList(props: { semesters: SemesterPapers[] }) {
	return (
		<div class="grid gap-y-6">
			<For each={props.semesters}>
				{(sem) => (
					<div class="grid gap-x-4 gap-y-1 grid-cols-1 md:grid-cols-[6.5rem_1fr]">
						<h4 class="text-sm font-medium text-dim-fg pbs-2">
							Semester {sem.semester}
						</h4>
						<ul class="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2">
							<For each={sem.papers}>{(paper) => <PaperLink paper={paper} />}</For>
						</ul>
					</div>
				)}
			</For>
		</div>
	);
}

function PaperLink(props: { paper: Paper }) {
	return (
		<li class="grid">
			<a
				href={props.paper.url}
				target="_blank"
				rel="noopener noreferrer"
				title={`Open PDF - ${props.paper.subject_code}`}
				class="no-underline flex items-center gap-2 px-3 py-1.5 rounded-md border border-border-subtle text-normal-fg hover:border-accent-bg hover:bg-hover hover:text-accent-fg"
			>
				<span class="text-dim-fg shrink-0">
					<FileTextIcon class="w-4 h-4" />
				</span>
				<span class="font-medium tabular-nums">{props.paper.subject_code}</span>
			</a>
		</li>
	);
}

function LoadingIndicator() {
	return (
		<div class="flex flex-col items-center justify-center gap-4 py-20 text-dim-fg">
			<BouncingDotsLoader class="w-24 text-accent-fg" />
			<span class="text-sm font-semibold italic">Loading papers...</span>
		</div>
	);
}

function Message(props: { text: string }) {
	return (
		<div class="grid place-items-center h-64">
			<p class="text-dim-fg text-lg">{props.text}</p>
		</div>
	);
}
