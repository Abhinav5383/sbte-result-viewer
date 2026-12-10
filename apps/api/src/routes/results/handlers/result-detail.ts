import type { TResultDetail, TResultDetailResponse, TStudent, TSubject } from "@app/shared/dto";
import { db } from "~/db/index";
import { type HandlerResult, notFoundResponseData, okResponseData } from "~/utils/http";

export async function getResultDetailHandler(
	roll: string,
): Promise<HandlerResult<TResultDetailResponse>> {
	const resultRow = await db
		.selectFrom("result")
		.innerJoin("remark", "remark.id", "result.remark_id")
		.select([
			"student_id",
			"result.id",
			"result.roll",
			"result.name",
			"result.semester",
			"result.college_code",
			"result.branch_code",
			"result.session",
			"result.total_max",
			"result.total_passing",
			"result.total_obtained",
			"result.sgpa_x100",
			"result.cgpa_x100",
			"remark.text as remark",
		])
		.where("result.roll", "=", roll)
		.orderBy("result.semester", "asc")
		.executeTakeFirst();

	if (!resultRow) {
		return notFoundResponseData(`No result found for roll: ${roll}`);
	}

	const subjectRows = await db
		.selectFrom("result_subject")
		.innerJoin("subject", "subject.id", "result_subject.subject_id")
		.select([
			"result_subject.result_id",
			"subject.name",
			"result_subject.type",
			"result_subject.credits",
			"result_subject.internal_max",
			"result_subject.internal_obtained",
			"result_subject.external_max",
			"result_subject.external_passing",
			"result_subject.external_obtained",
			"result_subject.total_max",
			"result_subject.total_passing",
			"result_subject.total_obtained",
			"result_subject.grade",
		])
		.where("result_subject.result_id", "=", resultRow.id)
		.orderBy("result_subject.type", "asc")
		.execute();

	const studentRow = await db
		.selectFrom("student")
		.select(["id", "reg_no", "name", "college_code", "branch_code", "session"])
		.where("student.id", "=", resultRow.student_id)
		.executeTakeFirstOrThrow();

	const subjects: TSubject[] = subjectRows.map((s) => ({
		name: s.name,
		type: s.type,
		credits: s.credits,
		internal: { max: s.internal_max, obtained: s.internal_obtained },
		external: {
			max: s.external_max,
			passing: s.external_passing,
			obtained: s.external_obtained,
		},
		total: {
			max: s.total_max,
			passing: s.total_passing,
			obtained: s.total_obtained,
		},
		grade: s.grade,
	}));

	const result: TResultDetail = {
		roll: resultRow.roll,
		name: resultRow.name,
		semester: resultRow.semester,
		college_code: resultRow.college_code,
		branch_code: resultRow.branch_code,
		session: resultRow.session,
		total_max: resultRow.total_max,
		total_passing: resultRow.total_passing,
		total_obtained: resultRow.total_obtained,
		sgpa_x100: resultRow.sgpa_x100,
		cgpa_x100: resultRow.cgpa_x100,
		remark: resultRow.remark,
		subjects: subjects,
	};

	const student: TStudent = {
		reg_no: studentRow.reg_no,
		name: studentRow.name,
		college_code: studentRow.college_code,
		branch_code: studentRow.branch_code,
		session: studentRow.session,
	};

	return okResponseData({
		result,
		student,
	});
}
