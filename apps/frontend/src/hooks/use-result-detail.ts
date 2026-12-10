import type { TStudentDetailResponse } from "@app/shared/dto";
import { getRegNoFromRoll } from "@app/shared/utils";
import { type Accessor, createMemo, onCleanup, refresh } from "solid-js";
import { fetchStudentDetail } from "~/lib/api/results";

const studentCache = new Map<string, TStudentDetailResponse>();

export function useResultDetail(roll: Accessor<string | null | undefined>) {
	const regNo = createMemo(() => {
		const _roll = roll();
		return _roll ? getRegNoFromRoll(_roll) : null;
	});

	const student = createMemo(async () => {
		const reg = regNo();
		if (!reg) return null;

		const cached = studentCache.get(reg);
		if (cached) return cached;

		const ctrl = new AbortController();
		onCleanup(() => ctrl.abort());

		const detail = await fetchStudentDetail(reg, ctrl.signal);
		studentCache.set(reg, detail);
		return detail;
	});

	const activeResult = createMemo(() => {
		const _roll = roll();
		return student()?.results.find((r) => r.roll === _roll) ?? null;
	});

	function refetch() {
		const reg = regNo();
		if (reg) studentCache.delete(reg);
		refresh(student);
	}

	return { regNo, student, activeResult, refetch };
}
