import { Show, untrack } from "solid-js";
import {
	ArrowDownWideNarrowIcon,
	ArrowUpWideNarrowIcon,
	SearchIcon,
} from "~/components/icons/lucide";
import { Button } from "~/components/ui/button";
import MultiSelect from "~/components/ui/multi-select";
import { Select } from "~/components/ui/select";
import { OrdinalSuffix } from "~/components/utils";
import { useDebouncedState } from "~/hooks/use-debounce";
import { useMeta } from "~/hooks/use-meta";
import { type FilterControls, SortBy, SortDirection } from "./types";

export interface ResultsFilterProps {
	hook: FilterControls;
	hideFilters?: string[];
	alwaysShowSort?: boolean;
	sortOptions?: { value: SortBy; label: string }[];
}

export function ResultsFilter(props: ResultsFilterProps) {
	const meta = useMeta();
	const filters = untrack(() => props.hook);

	const collegeOptions = () => {
		const selectedBranches = new Set(filters.branch());
		const selectedColleges = new Set(untrack(filters.college));

		return meta
			.colleges()
			.filter(
				(c) =>
					selectedBranches.size === 0 ||
					selectedColleges.has(c.code) ||
					c.branches.some((b) => selectedBranches.has(b.code)),
			)
			.map((c) => ({
				value: c.short_name,
				label: c.short_name,
				keywords: [c.full_name, String(c.code)],
			}));
	};

	const branchOptions = () => {
		const selectedColleges = new Set(filters.college());
		const selectedBranches = new Set(untrack(filters.branch));

		const available = new Set<number>();
		for (const c of meta.colleges()) {
			if (selectedColleges.has(c.code)) {
				for (const b of c.branches) available.add(b.code);
			}
		}

		return meta
			.branches()
			.filter(
				(b) =>
					selectedColleges.size === 0 ||
					available.has(b.code) ||
					selectedBranches.has(b.code),
			)
			.map((b) => ({
				value: b.name,
				label: b.name,
			}));
	};

	const sessionOptions = () =>
		meta.sessions().map((s) => ({
			value: s,
			label: s.length === 2 ? `20${s}` : s,
		}));

	const semesterOptions = () => {
		const selectedSessions = new Set(filters.session());

		let visibleSems: number[];
		if (selectedSessions.size === 0) {
			visibleSems = [...meta.semesters()];
		} else {
			const items = new Set<number>();
			for (const [session, sems] of Object.entries(meta.session_semesters())) {
				if (!selectedSessions.has(session)) continue;
				for (const s of sems) items.add(s);
			}

			// always show already selected items
			for (const sem of untrack(filters.semester)) items.add(sem);

			visibleSems = [...items];
		}

		return visibleSems
			.sort((a, b) => a - b)
			.map((sem) => ({
				value: sem.toString(),
				label: `${sem}${OrdinalSuffix(sem.toString())} Semester`,
			}));
	};

	const debouncedSearch = useDebouncedState(
		() => filters.query(),
		(val) => filters.setQuery(val),
		{ delay: 2000 },
	);

	return (
		<>
			<div hidden={props.hideFilters?.includes("query")}>
				<label for="search-input" class="w-fit">
					Search
				</label>
				<div class="relative">
					<input
						id="search-input"
						type="text"
						autocomplete="off"
						spellcheck={false}
						placeholder="Search by name or roll..."
						value={debouncedSearch.value()}
						onInput={(e) => debouncedSearch.setValue(e.currentTarget.value)}
						onBlur={() => debouncedSearch.flush()}
						onKeyDown={(e) => {
							if (e.key === "Enter") {
								debouncedSearch.flush();
							}
						}}
						class="no-focus-ring border-border focus:border-accent-bg w-full"
					/>
					<Button
						variant="primary-alt"
						size="icon-sm"
						onClick={debouncedSearch.flush}
						class="grid place-content-center absolute rounded aspect-square inset-y-1 inset-e-1"
						title="Search"
					>
						<SearchIcon />
					</Button>
				</div>
			</div>

			<div hidden={props.hideFilters?.includes("college")}>
				<label for="college-filter">College</label>
				<MultiSelect
					id="college-filter"
					selected={filters.collegeNames()}
					onChange={filters.setCollege}
					options={collegeOptions()}
					placeholder="All Colleges"
					immediate={false}
				/>
			</div>

			<div hidden={props.hideFilters?.includes("branch")}>
				<label for="branch-filter">Branch</label>
				<MultiSelect
					id="branch-filter"
					selected={filters.branchNames()}
					onChange={filters.setBranch}
					options={branchOptions()}
					placeholder="All Branches"
					immediate={false}
				/>
			</div>

			<div hidden={props.hideFilters?.includes("session")}>
				<label for="session-filter">Admission year</label>
				<MultiSelect
					id="session-filter"
					selected={filters.session()}
					onChange={filters.setSession}
					options={sessionOptions()}
					placeholder="All Sessions"
					immediate={false}
				/>
			</div>

			<div hidden={props.hideFilters?.includes("semester")}>
				<label for="semester-filter">Semester</label>
				<MultiSelect
					id="semester-filter"
					selected={filters.semester().map((s) => s.toString())}
					onChange={(list) =>
						filters.setSemester(
							list.map((v) => Number.parseInt(v, 10)).filter((n) => !Number.isNaN(n)),
						)
					}
					options={semesterOptions()}
					placeholder="All Semesters"
					immediate={false}
				/>
			</div>

			<div class={props.alwaysShowSort ? "" : "@min-desktop:hidden"}>
				<label for="mb-sort">Sort By</label>
				<div class="grid grid-cols-[1fr_auto]">
					<Select
						id="mb-sort"
						value={filters.sortBy()}
						onChange={(v) => filters.setSortFilter(v as SortBy, filters.sortOrder())}
						options={
							props.sortOptions ?? [
								{ value: SortBy.MARKS, label: "Marks" },
								{ value: SortBy.SGPA, label: "SGPA" },
								{ value: SortBy.NAME, label: "Name" },
								{ value: SortBy.ROLL, label: "Roll" },
							]
						}
						class="rounded-e-none"
					/>

					<SortOrderToggle
						order={filters.sortOrder()}
						onToggle={() =>
							filters.setSortFilter(
								filters.sortBy(),
								filters.sortOrder() === SortDirection.DESC
									? SortDirection.ASC
									: SortDirection.DESC,
							)
						}
					/>
				</div>
			</div>
		</>
	);
}

function SortOrderToggle(props: { order: SortDirection; onToggle: () => void }) {
	const label = () =>
		props.order === SortDirection.DESC
			? "Descending, switch to ascending"
			: "Ascending, switch to descending";

	return (
		<Button
			variant="secondary"
			size="icon"
			onClick={props.onToggle}
			title={label()}
			aria-label={label()}
			class="rounded-s-none border-[0.13rem] border-s-0 border-border bg-control hover:bg-control hover:border-accent-bg"
		>
			<Show
				when={props.order === SortDirection.DESC}
				fallback={<ArrowUpWideNarrowIcon class="text-accent-fg" />}
			>
				<ArrowDownWideNarrowIcon class="text-accent-fg" />
			</Show>
		</Button>
	);
}
