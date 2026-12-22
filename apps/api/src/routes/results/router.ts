import { API_REVISION } from "@app/shared/consts";
import { ExportQuerySchema, LeaderboardQuerySchema, ResultQuerySchema } from "@app/shared/schemas";
import { Hono } from "hono";
import { z } from "zod";
import { getDataVersion } from "~/lib/data-version";
import { CACHE_CONTROL, invalidRequestResponse } from "~/utils/http";
import { respondJson } from "~/utils/jsonRes";
import { createExportCsvStream } from "./handlers/export-csv";
import { getLeaderboardHandler } from "./handlers/leaderboard";
import { listResultsHandler } from "./handlers/list";
import { getMetaHandler } from "./handlers/meta";
import { getResultDetailHandler } from "./handlers/result-detail";
import { getStudentDetailHandler } from "./handlers/student";
import { getReqQueries } from "./utils/query-params";

export const resultsRouter = new Hono();

resultsRouter.get("/meta", async (c) => {
	const dataVersion = await getDataVersion();
	const etag = `"meta-v${dataVersion}-r${API_REVISION}"`;

	if (c.req.header("if-none-match") === etag) {
		return c.body(null, 304);
	}

	const res = await getMetaHandler(dataVersion);

	c.header("ETag", etag);
	c.header("Cache-Control", CACHE_CONTROL.SHORT);
	return respondJson(c, res);
});

resultsRouter.get("/results", async (c) => {
	const parseResult = ResultQuerySchema.safeParse(getReqQueries(c.req));
	if (!parseResult.success) {
		return invalidRequestResponse(c, parseResult.error.issues[0]?.message);
	}

	const dataVersion = await getDataVersion();
	const res = await listResultsHandler(parseResult.data, dataVersion);
	if (res.status === 200) {
		c.header("Cache-Control", CACHE_CONTROL.SHORT);
	}
	return respondJson(c, res);
});

const RollParamSchema = z.string().min(5).max(30);

resultsRouter.get("/results/:roll", async (c) => {
	const parseResult = RollParamSchema.safeParse(c.req.param("roll"));
	if (!parseResult.success) {
		return invalidRequestResponse(c, "Invalid roll number format");
	}

	const res = await getResultDetailHandler(parseResult.data);
	if (res.status === 200) {
		c.header("Cache-Control", CACHE_CONTROL.LONG);
	}
	return respondJson(c, res);
});

resultsRouter.get("/leaderboard", async (c) => {
	const parseResult = LeaderboardQuerySchema.safeParse(getReqQueries(c.req));
	if (!parseResult.success) {
		return invalidRequestResponse(c, parseResult.error.issues[0]?.message);
	}

	const dataVersion = await getDataVersion();
	const res = await getLeaderboardHandler(parseResult.data, dataVersion);
	if (res.status === 200) {
		c.header("Cache-Control", CACHE_CONTROL.SHORT);
	}
	return respondJson(c, res);
});

resultsRouter.get("/students/:regNo", async (c) => {
	const parseResult = RollParamSchema.safeParse(c.req.param("regNo"));
	if (!parseResult.success) {
		return invalidRequestResponse(c, "Invalid roll number format");
	}

	const res = await getStudentDetailHandler(parseResult.data);
	if (res.status === 200) {
		c.header("Cache-Control", CACHE_CONTROL.LONG);
	}
	return respondJson(c, res);
});

resultsRouter.get("/export.csv", async (c) => {
	const parseResult = ExportQuerySchema.safeParse(getReqQueries(c.req));
	if (!parseResult.success) {
		return invalidRequestResponse(c, parseResult.error.issues[0]?.message);
	}

	const stream = createExportCsvStream(parseResult.data);

	return new Response(stream, {
		headers: {
			"Content-Type": "text/csv; charset=utf-8",
			"Content-Disposition": 'attachment; filename="sbte-results.csv"',
			"Cache-Control": CACHE_CONTROL.SHORT,
		},
	});
});
