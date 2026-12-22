import type { HonoRequest } from "hono";

// Return unwrapped value if there's only one item in the array
// Having everything wrapped in an Array is inconvenient to use in Zod
export function getReqQueries(req: HonoRequest) {
	const queries = req.queries();
	const res: Record<string, string | string[]> = {};

	for (const k in queries) {
		const v = queries[k];

		if (v.length > 1) res[k] = v;
		else if (v.length === 1) res[k] = v[0];
	}

	return res;
}
