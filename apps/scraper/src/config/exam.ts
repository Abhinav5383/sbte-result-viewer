export interface ExamSemester {
	semester: number;
	admissionYear: number;
}

export interface ExamConfig {
	name: string;
	semesters: ExamSemester[];
}

/**
 * Automatically determine the exam config based on the date.
 * - June to November (months 5 to 10): Odd semester preset (1st, 3rd, 5th).
 *   Admissions take place in July, so 1st semester students have admissionYear = current year.
 * - December to May: Even semester preset (2nd, 4th, 6th).
 *   Students are from the previous 3 admission years.
 */
export function getExamPreset(date: Date = new Date()): ExamConfig {
	const year = date.getFullYear();
	const month = date.getMonth();

	const isEvenSem = month > 4 && month < 11;
	if (isEvenSem) {
		return {
			name: `May ${year} Exam (Even Semesters: 2nd, 4th, 6th)`,
			semesters: [
				{ semester: 2, admissionYear: year - 1 },
				{ semester: 4, admissionYear: year - 2 },
				{ semester: 6, admissionYear: year - 3 },
			],
		};
	}

	const examYear = month >= 11 ? year : year - 1;
	return {
		name: `December ${examYear} Exam (Odd Semesters: 1st, 3rd, 5th)`,
		semesters: [
			{ semester: 1, admissionYear: examYear },
			{ semester: 3, admissionYear: examYear - 1 },
			{ semester: 5, admissionYear: examYear - 2 },
		],
	};
}

export const CURRENT_EXAM_CONFIG: ExamConfig = getExamPreset();
