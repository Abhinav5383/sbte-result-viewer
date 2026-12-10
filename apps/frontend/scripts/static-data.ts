import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import {
	CURRICULUM_DATA_FILE,
	type CurriculumSession,
	PYQ_DATA_FILE,
	type PyqPaper,
} from "../src/pages/tools/static-data";

const SBTE_ORIGIN = "https://sbte.bihar.gov.in";
const PYQ_API = `${SBTE_ORIGIN}/api/web/previous_year_question`;
const CURRICULUM_API = `${SBTE_ORIGIN}/api/web/syllabus`;

const PUBLIC_DIR = join(import.meta.dirname, "../public");
const REQUEST_TIMEOUT_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 3;

async function main() {
	const [pyq, curriculum] = await Promise.all([
		fetchJson<{ body: RawPaper[] }>(PYQ_API).then((res) => res.body.map(normalizePaper)),
		fetchJson<{ data: RawSession[] }>(CURRICULUM_API).then((res) =>
			res.data.map(normalizeSession).sort((a, b) => b.id - a.id),
		),
	]);

	await writeJson(PYQ_DATA_FILE, pyq);
	await writeJson(CURRICULUM_DATA_FILE, curriculum);
	console.log(`Saved ${pyq.length} PYQ papers and ${curriculum.length} curriculum sessions.`);
}
main();

interface RawPaper {
	exam_year: string;
	held: string;
	attachment: string;
	branch: string;
	semester: string;
	type: string;
	subject_code: string;
	branch_code: string | number;
}

function normalizePaper(raw: RawPaper): PyqPaper {
	// some urls have whitespaces before the file name which results in a 404 from the server
	const subjectCode = raw.subject_code.trim();
	const attachment = raw.attachment.replace(raw.subject_code, subjectCode);

	return {
		exam_year: raw.exam_year.trim(),
		held: raw.held.replace(/\s*,\s*/g, " ").trim(),
		type: raw.type.trim().toLowerCase() === "supplement" ? "supplement" : "regular",
		semester: raw.semester.trim(),
		subject_code: subjectCode,
		branch: raw.branch.trim(),
		branch_code: String(raw.branch_code).trim(),
		url: pdfUrl(attachment),
	};
}

interface RawSession {
	id: number;
	session: string;
	branches: {
		branch: string;
		branch_code: string | number;
		/** `link[i]` is the PDF for `semester[i]` */
		link: string[];
		semester: string[];
	}[];
}

function normalizeSession(raw: RawSession): CurriculumSession {
	return {
		id: raw.id,
		label: raw.session.replace(/^from admission session\s*/i, "").trim(),
		branches: raw.branches
			.map((b) => ({
				code: String(b.branch_code).trim(),
				name: b.branch.trim(),
				semesters: b.semester
					.map((label, i) => ({ number: Number.parseInt(label, 10), link: b.link[i] }))
					.filter((s) => Number.isFinite(s.number) && s.link)
					.sort((x, y) => x.number - y.number)
					.map((s) => ({ number: s.number, url: pdfUrl(s.link) })),
			}))
			.sort((a, b) => Number(a.code) - Number(b.code)),
	};
}

function pdfUrl(path: string) {
	return encodeURI(SBTE_ORIGIN + path.trim());
}

async function fetchJson<T>(url: string): Promise<T> {
	for (let attempt = 1; ; attempt++) {
		try {
			console.log(`→ Fetching ${url} (attempt ${attempt})`);
			const res = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			return (await res.json()) as T;
		} catch (err) {
			if (attempt >= MAX_ATTEMPTS) throw err;
			console.warn(`  ${url} failed: ${err}. Retrying...`);
		}
	}
}

async function writeJson(file: string, data: unknown) {
	const path = join(PUBLIC_DIR, file);
	await mkdir(dirname(path), { recursive: true });
	await writeFile(path, JSON.stringify(data));
	console.log(`  wrote ${path}`);
}
