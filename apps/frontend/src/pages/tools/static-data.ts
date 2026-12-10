export const PYQ_DATA_FILE = "data/pyq.json";
export const CURRICULUM_DATA_FILE = "data/curriculum.json";

export interface PyqPaper {
	exam_year: string;
	held: string;
	type: "regular" | "supplement";
	semester: string;
	subject_code: string;
	branch: string;
	branch_code: string;
	url: string;
}

export interface CurriculumSession {
	id: number;
	label: string;
	branches: CurriculumBranch[];
}

export interface CurriculumBranch {
	code: string;
	name: string;
	semesters: { number: number; url: string }[];
}
