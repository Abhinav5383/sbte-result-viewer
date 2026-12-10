import type { PyqPaper } from "~/pages/tools/static-data";

export type Paper = PyqPaper;

export interface SemesterPapers {
	semester: string;
	papers: Paper[];
}

export interface YearGroup {
	year: string;
	regular: SemesterPapers[];
	supplement: SemesterPapers[];
}

export interface BranchGroup {
	code: string;
	branch: string;
	count: number;
	years: YearGroup[];
}

export function isSupplement(paper: Paper) {
	return paper.type === "supplement";
}

function isTheory(paper: Paper) {
	return paper.subject_code.toUpperCase().startsWith("T");
}

export function uniqueSorted(values: string[], numeric = false) {
	const list = [...new Set(values)].filter(Boolean);
	return numeric
		? list.sort((a, b) => Number(a) - Number(b))
		: list.sort((a, b) => a.localeCompare(b));
}

export function groupPapers(papers: Paper[]): BranchGroup[] {
	const byBranch = new Map<string, Paper[]>();
	for (const p of papers) {
		const list = byBranch.get(p.branch_code) ?? [];
		list.push(p);
		byBranch.set(p.branch_code, list);
	}

	return [...byBranch]
		.map(([code, list]) => ({
			code,
			branch: list[0].branch,
			count: list.length,
			years: groupByYear(list),
		}))
		.sort((a, b) => a.branch.localeCompare(b.branch));
}

function groupByYear(papers: Paper[]): YearGroup[] {
	const years = uniqueSorted(papers.map((p) => p.exam_year)).reverse();
	return years.map((year) => {
		const inYear = papers.filter((p) => p.exam_year === year);
		const regular = inYear.filter((p) => !isSupplement(p));
		const supplement = inYear.filter(isSupplement);
		return {
			year,
			regular: groupBySemester(regular),
			supplement: groupBySemester(supplement),
		};
	});
}

function groupBySemester(papers: Paper[]): SemesterPapers[] {
	return uniqueSorted(
		papers.map((p) => p.semester),
		true,
	).map((semester) => ({
		semester,
		papers: papers
			.filter((p) => p.semester === semester)
			.sort(
				(a, b) =>
					Number(!isTheory(a)) - Number(!isTheory(b)) ||
					a.subject_code.localeCompare(b.subject_code),
			),
	}));
}
