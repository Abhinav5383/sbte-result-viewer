import type { TResultDetail, TStudentDetailResponse, TSubject } from "@app/shared/dto";
import { PAPER_NAME, PAPER_TYPE } from "@app/shared/types";
import { For, Show } from "solid-js";
import { BranchBadge } from "~/components/misc/badges";
import { Select } from "~/components/ui/select";
import { cn, OrdinalSuffix } from "~/components/utils";
import { useMeta } from "~/hooks/use-meta";
import { alphabeticalGradeClass, marksClass, sgpaClass } from "~/lib/grade-utils";

interface ResultDetailDialogProps {
	data: TStudentDetailResponse;
	activeResult: TResultDetail;
	onRollChange: (roll: string) => void;
}

export function ResultDetailDialog(props: ResultDetailDialogProps) {
	const meta = useMeta();

	const result = () => props.activeResult;
	const branchName = () => meta.getBranchName(result().branch_code);
	const collegeFullName = () => meta.getCollegeFullName(result().college_code);

	function semesterSelector() {
		const d = props.data;
		if (!d) return undefined;

		const results = d.results ?? [];
		const current = result();
		if (!current) return undefined;

		if (results.length <= 1) {
			return current.semester.toString();
		}

		return (
			<div class="inline-block">
				<Select
					value={current.roll}
					onChange={props.onRollChange}
					options={results.map((r) => ({
						label: `${r.semester}${OrdinalSuffix(r.semester)} sem`,
						value: r.roll,
					}))}
					class="min-w-0 w-fit border-transparent min-h-0 bg-surface text-current"
					triggerClass="min-h-0 p-0 gap-1 ps-1 pe-0.5 text-sm"
				/>
			</div>
		);
	}

	return (
		<div class="@container">
			<div class="grid gap-y-1 p-6 bg-accent-bg text-zinc-50">
				<div class="flex flex-wrap items-center gap-x-3 pe-12">
					<h1 class="text-3xl font-extrabold">{result().name}</h1>

					<BranchBadge branch={branchName()} semester={semesterSelector()} />

					<Show when={result().cgpa_x100}>
						{(cgpa) => (
							<span
								class={`branch-badge ${branchName().toLowerCase()} inline-block ps-2 pe-0.5 rounded-lg text-sm`}
							>
								CGPA
								<em class="inline-block not-italic ms-1 px-1.5 py-0.5 my-0.5 bg-white/75 dark:bg-black/30 rounded-md">
									{(cgpa() / 100).toFixed(2)}
								</em>
							</span>
						)}
					</Show>
				</div>

				<span class="text-accent-bg-text font-medium">{collegeFullName()}</span>

				<span class="font-semibold py-1 tabular-nums">{result().roll}</span>
			</div>

			<div class="grid gap-4 p-4">
				<div class="grid grid-cols-1 xs:grid-cols-2 gap-4">
					<div class="grid gap-1 place-items-center bg-surface rounded-lg p-6 border-[0.07rem] border-border-subtle">
						<h2 class="uppercase font-semibold text-dim-fg text-sm">Obtained Marks</h2>
						<span
							class={cn(
								"text-4xl font-bold",
								marksClass(result().total_obtained, result().total_max),
							)}
						>
							{result().total_obtained}
						</span>
						<span class="text-dim-fg">Out of {result().total_max}</span>
					</div>

					<div class="grid gap-1 place-items-center bg-surface rounded-lg p-6 border-[0.07rem] border-border-subtle">
						<h2 class="uppercase font-semibold text-dim-fg text-sm">SGPA</h2>
						<span class={cn("text-4xl font-bold", sgpaClass(result().sgpa_x100 / 100))}>
							{(result().sgpa_x100 / 100).toFixed(2)}
						</span>
						<span class="text-dim-fg">{result().remark}</span>
					</div>
				</div>

				<div class="grid gap-6">
					<For each={Object.values(PAPER_TYPE)}>
						{(paperType) => (
							<SubjectCategory
								title={PAPER_NAME[paperType as keyof typeof PAPER_NAME]}
								subjects={result().subjects.filter((sub) => sub.type === paperType)}
							/>
						)}
					</For>
				</div>
			</div>
		</div>
	);
}

interface SubjectCategoryProps {
	title: string;
	subjects: TSubject[];
}

function SubjectCategory(props: SubjectCategoryProps) {
	return (
		<Show when={props.subjects.length > 0}>
			<div class="grid grid-cols-1 @md:grid-cols-2 @4xl:grid-cols-3 gap-3 border-bs-[0.07rem] border-border mt-3 pt-3">
				<span class="capitalize text-xl font-bold text-dim-fg col-span-full">
					{props.title}
				</span>
				<For each={props.subjects}>
					{(subject) => <SubjectMarksDetails sub={subject} />}
				</For>
			</div>
		</Show>
	);
}

function SubjectMarksDetails(props: { sub: TSubject }) {
	return (
		<div class="grid gap-3 bg-surface rounded-lg px-4 py-3 border-[0.07rem] border-border-subtle tabular-nums">
			<div class="h-fit flex gap-3 items-center">
				<span class="text-lg leading-tight font-medium">{props.sub.name}</span>
				<span
					class={cn(
						"bg-current/10 px-2 py-0.5 self-start ms-auto mt-[0.15em] rounded-md text-xs font-bold",
						alphabeticalGradeClass(props.sub.grade),
					)}
				>
					{props.sub.grade}
				</span>
			</div>

			<SubjectMarksRow sub={props.sub} />
		</div>
	);
}

function MarksDivider() {
	return <span class="leading-none text-[0.9em] text-dim-fg/50">/</span>;
}

function SubjectMarksRow(props: { sub: TSubject }) {
	return (
		<div class="grid gap-x-1 gap-y-3 grid-cols-[repeat(4,max-content)] font-medium text-xs text-dim-fg [&>div>*:not(:first-child)]:justify-self-end">
			<Show
				when={props.sub.external.max}
				fallback={
					<div class="grid items-end col-span-full grid-cols-subgrid">
						<span class="trim-both">Internal:</span>
						<span
							class={cn(
								"trim-both font-semibold text-lg",
								marksClass(props.sub.total.obtained ?? 0, props.sub.total.max ?? 1),
							)}
						>
							{props.sub.internal.obtained ?? "-"}
						</span>

						<MarksDivider />
						<span class="trim-both">{props.sub.internal.max}</span>
					</div>
				}
			>
				<div class="grid items-end col-span-full grid-cols-subgrid">
					<span class="trim-both">External:</span>
					<span class="trim-both font-semibold text-normal-fg">
						{props.sub.external.obtained ?? "-"}
					</span>

					<MarksDivider />
					<span class="trim-both">{props.sub.external.max}</span>
				</div>

				<div class="grid items-end col-span-full grid-cols-subgrid">
					<span class="trim-both">Internal:</span>
					<span class="trim-both font-semibold text-normal-fg">
						{props.sub.internal.obtained ?? "-"}
					</span>

					<MarksDivider />
					<span class="trim-both">{props.sub.internal.max}</span>
				</div>

				<div class="grid items-end col-span-full grid-cols-subgrid">
					<span class="trim-both">Total:</span>
					<span
						class={cn(
							"trim-both font-semibold text-lg",
							marksClass(props.sub.total.obtained ?? 0, props.sub.total.max ?? 1),
						)}
					>
						{props.sub.total.obtained ?? "-"}
					</span>

					<MarksDivider />
					<span class="trim-both">{props.sub.total.max}</span>
				</div>
			</Show>
		</div>
	);
}
