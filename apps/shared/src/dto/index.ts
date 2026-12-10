export type ApiResponse<T> = { success: false; error: string } | { success: true; data: T };

export type TSubject = {
	name: string;
	type: number; // 1=theory 2=practical 3=term work
	credits: number | null;
	internal: { max: number | null; obtained: number | null };
	external: {
		max: number | null;
		passing: number | null;
		obtained: number | null;
	};
	total: {
		max: number | null;
		passing: number | null;
		obtained: number | null;
	};
	grade: string;
};

export type TStudent = {
	reg_no: string;
	name: string;
	college_code: number;
	branch_code: number;
	session: string;
};

export type TResultRow = {
	roll: string;
	name: string;
	semester: number;
	college_code: number;
	branch_code: number;
	session: string;
	total_max: number;
	total_passing: number;
	total_obtained: number;
	sgpa_x100: number;
	cgpa_x100: number | null;
	remark: string;
};

export type TResultListData = {
	results: TResultRow[];
	total?: number;
	next_cursor?: string;
	data_version: number;
};

export type TResultListResponse = ApiResponse<TResultListData>;

export type TResultDetail = {
	roll: string;
	name: string;
	semester: number;
	college_code: number;
	branch_code: number;
	session: string;
	total_max: number;
	total_passing: number;
	total_obtained: number;
	sgpa_x100: number;
	cgpa_x100: number | null;
	remark: string;
	subjects: TSubject[];
};

export type TStudentDetailResponse = {
	student: TStudent;
	results: TResultDetail[];
};

export type TResultDetailResponse = {
	student: TStudent;
	result: TResultDetail;
};

// -------

export enum CollegeType {
	GOVT = "govt",
	PRIVATE = "private",
}

export type CollegeBranchMeta = {
	code: number;
	seats: number;
	extra_seats: number;
};

export type CollegeMeta = {
	code: number;
	short_name: string;
	full_name: string;
	type: CollegeType;
	total_seats: number;
	branches: CollegeBranchMeta[];
};

export type BranchMeta = {
	code: number;
	name: string;
};

export type MetaData = {
	colleges: CollegeMeta[];
	branches: BranchMeta[];
	session_semesters: Record<string, number[]>;
	total_results?: number;
	total_students?: number;
	data_version: number;
};

export type MetaResponse = ApiResponse<MetaData>;

export type LeaderboardRow = {
	reg_no: string;
	name: string;
	college_code: number;
	branch_code: number;
	session: string;
	avg_obtained: number;
	avg_max: number;
	avg_sgpa_x100: number;
	cgpa_x100: number | null;
	semesters_count: number;
	rank: number;
};

export type LeaderboardData = {
	results: LeaderboardRow[];
	total?: number;
	next_cursor?: string;
	data_version: number;
};

export type LeaderboardResponse = ApiResponse<LeaderboardData>;

export type StudentRow = {
	reg_no: string;
	name: string;
	college_code: number;
	branch_code: number;
	session: string;
};

export type StudentsData = {
	students: StudentRow[];
};

export type StudentsResponse = ApiResponse<StudentsData>;
