import type { BranchMeta, CollegeMeta, MetaData } from "@app/shared/dto";
import { createMemo, createSignal } from "solid-js";
import { fetchMeta } from "~/lib/api/results";
import { sortBranches, sortColleges } from "~/lib/meta-order";

// Shared across the app, so it lives at module level (no owner).
// A plain signal-backed fetch keeps `loading`/`error` available without needing a <Loading> boundary.
const [metaData, setMetaData] = createSignal<MetaData | undefined>(undefined);
const [metaLoading, setMetaLoading] = createSignal(true);
const [metaError, setMetaError] = createSignal<unknown>(undefined);

async function refetch() {
	setMetaLoading(true);
	setMetaError(undefined);
	try {
		setMetaData(await fetchMeta());
	} catch (err) {
		setMetaError(err);
	} finally {
		setMetaLoading(false);
	}
}

refetch();

export function useMeta() {
	const data = metaData;
	const loading = metaLoading;
	const error = metaError;

	const collegeMap = createMemo(() => {
		const map = new Map<number, CollegeMeta>();
		const colleges = data()?.colleges ?? [];
		for (const c of colleges) {
			map.set(c.code, c);
		}
		return map;
	});

	const branchMap = createMemo(() => {
		const map = new Map<number, BranchMeta>();
		const branches = data()?.branches ?? [];
		for (const b of branches) {
			map.set(b.code, b);
		}
		return map;
	});

	const colleges = createMemo(() => sortColleges(data()?.colleges ?? []));
	const branches = createMemo(() => sortBranches(data()?.branches ?? [], data()?.colleges ?? []));

	const session_semesters = () => data()?.session_semesters ?? {};

	const sessions = createMemo(() => {
		return Object.keys(session_semesters()).sort((a, b) => b.localeCompare(a));
	});

	const semesters = createMemo(() => {
		const sems = new Set<number>(Object.values(session_semesters()).flat());
		return [...sems].sort((a, b) => a - b);
	});

	// -------------- Helper Functions -------------------------
	function getCollege(code: number): CollegeMeta | undefined {
		return collegeMap().get(code);
	}

	function getCollegeName(code: number): string {
		return collegeMap().get(code)?.short_name ?? `College ${code}`;
	}

	function getCollegeFullName(code: number): string {
		return collegeMap().get(code)?.full_name ?? `College ${code}`;
	}

	function getBranchName(code: number): string {
		return branchMap().get(code)?.name ?? `Branch ${code}`;
	}

	function getCollegeCode(nameOrCode: string | number): number | undefined {
		if (typeof nameOrCode === "number") return nameOrCode;
		const n = Number.parseInt(nameOrCode, 10);
		if (!Number.isNaN(n) && collegeMap().has(n)) {
			return n;
		}
		const lower = nameOrCode.trim().toLowerCase();
		for (const c of collegeMap().values()) {
			if (c.short_name.toLowerCase() === lower || c.full_name.toLowerCase() === lower) {
				return c.code;
			}
		}
		return undefined;
	}

	function getBranchCode(nameOrCode: string | number): number | undefined {
		if (typeof nameOrCode === "number") return nameOrCode;
		const n = Number.parseInt(nameOrCode, 10);
		if (!Number.isNaN(n) && branchMap().has(n)) {
			return n;
		}
		const lower = nameOrCode.trim().toLowerCase();
		for (const b of branchMap().values()) {
			if (b.name.toLowerCase() === lower) {
				return b.code;
			}
		}
		return undefined;
	}

	function getCollegeCanonicalName(nameOrCode: string | number): string {
		const code = getCollegeCode(nameOrCode);
		if (code !== undefined) {
			return getCollegeName(code);
		}
		return String(nameOrCode);
	}

	function getBranchCanonicalName(nameOrCode: string | number): string {
		const code = getBranchCode(nameOrCode);
		if (code !== undefined) {
			return getBranchName(code);
		}
		return String(nameOrCode);
	}

	return {
		data,
		loading,
		error,
		refetch,
		colleges,
		branches,
		sessions,
		semesters,
		session_semesters,

		totalResults: () => data()?.total_results ?? 0,
		totalStudents: () => data()?.total_students ?? 0,
		dataVersion: () => data()?.data_version ?? 0,
		getCollege,
		getCollegeName,
		getCollegeFullName,
		getBranchName,
		getCollegeCode,
		getBranchCode,
		getCollegeCanonicalName,
		getBranchCanonicalName,
	};
}
