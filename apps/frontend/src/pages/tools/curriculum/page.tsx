import { createMemo, Errored, For, Loading } from "solid-js";
import { ChevronRightIcon } from "~/components/icons/chevron-right";
import { PageMeta } from "~/components/misc/page-meta";
import {
	CURRICULUM_DATA_FILE,
	type CurriculumBranch,
	type CurriculumSession,
} from "~/pages/tools/static-data";
import { paths } from "~/routes";

async function loadCurriculum(): Promise<CurriculumSession[]> {
	const res = await fetch(import.meta.env.BASE_URL + CURRICULUM_DATA_FILE);
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	return res.json();
}

export default function CurriculumPage() {
	const sessions = createMemo(loadCurriculum);

	return (
		<main class="grid gap-4 content-start px-6 pbe-12">
			<PageMeta
				title="Curriculum | SBTE Results Viewer"
				description="Find the SBTE Bihar polytechnic curriculum PDF for any branch and semester, by admission session."
				path={paths.tools.curriculum()}
			/>
			<div class="py-4">
				<h1 class="text-3xl font-bold text-normal-fg">Curriculum</h1>
				<p class="text-dim-fg pbs-1">
					Official SBTE syllabus PDFs for every branch and semester, by admission session.
				</p>
			</div>

			<Errored fallback={<Message text="Failed to load data. Please try again later." />}>
				<Loading fallback={<Message text="Loading..." />}>
					<div class="grid">
						<For each={sessions()}>
							{(session, i) => <SessionSection session={session} open={i() === 0} />}
						</For>
					</div>
				</Loading>
			</Errored>
		</main>
	);
}

function SessionSection(props: { session: CurriculumSession; open: boolean }) {
	return (
		<details class="group" open={props.open}>
			<summary class="flex items-center gap-2 py-3 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden hover:text-accent-fg">
				<ChevronRightIcon class="w-5 h-5 shrink-0 text-dim-fg transition-transform group-open:rotate-90" />
				<h2 class="text-xl font-semibold">{props.session.label}</h2>
				<span class="text-sm text-dim-fg pbs-0.5">
					{props.session.branches.length}{" "}
					{props.session.branches.length === 1 ? "branch" : "branches"}
				</span>
			</summary>

			<div class="grid grid-cols-[max-content_minmax(0,1fr)] min-[48rem]:grid-cols-[max-content_max-content_1fr] gap-x-5">
				<div class="hidden min-[48rem]:grid col-span-full grid-cols-subgrid py-2 text-sm font-medium text-dim-fg border-b border-border">
					<span>Code</span>
					<span>Branch</span>
					<span>Semesters</span>
				</div>
				<For each={props.session.branches}>{(branch) => <BranchRow branch={branch} />}</For>
			</div>

			<hr class="mbs-4 mbe-2 border-border" />
		</details>
	);
}

function BranchRow(props: { branch: CurriculumBranch }) {
	return (
		<div class="grid col-span-full grid-cols-subgrid gap-y-2 items-center py-3 min-[48rem]:py-2 border-b border-border-subtle last:border-b-0">
			<span class="font-semibold tabular-nums text-accent-fg">{props.branch.code}</span>
			<span class="text-normal-fg">{props.branch.name}</span>

			<ul class="col-start-2 min-[48rem]:col-start-auto flex flex-wrap gap-1.5">
				<For each={props.branch.semesters}>
					{(sem) => (
						<li>
							<a
								href={sem.url}
								target="_blank"
								rel="noopener noreferrer"
								class="no-underline grid place-content-center h-9 min-[48rem]:h-8 w-16 rounded-md border border-border-subtle text-sm font-medium text-accent-fg hover:bg-accent-bg hover:text-accent-bg-text hover:border-accent-bg"
							>
								Sem {sem.number}
							</a>
						</li>
					)}
				</For>
			</ul>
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
