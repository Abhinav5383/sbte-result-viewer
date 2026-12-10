import { createRouter } from "@solidjs/router";
import NotFoundPage from "./pages/404";
import AboutPage from "./pages/about/page";
import LeaderboardPage from "./pages/leaderboard/page";
import HomePage from "./pages/page";
import CsvExportPage from "./pages/tools/csv-export/page";
import CurriculumPage from "./pages/tools/curriculum/page";
import { ToolsPage } from "./pages/tools/page";
import PyqPage from "./pages/tools/pyq/page";

const Router = createRouter({
	base: import.meta.env.BASE_URL.replace(/\/$/, ""),
	routes: [
		{
			path: "/",
			component: HomePage,
		},
		{
			path: "/leaderboard",
			component: LeaderboardPage,
		},
		{
			path: "/about",
			component: AboutPage,
		},
		{
			path: "/tools",
			children: [
				{
					path: "/",
					component: ToolsPage,
				},
				{
					path: "/csv-export",
					component: CsvExportPage,
				},
				{
					path: "/pyq",
					component: PyqPage,
				},
				{
					path: "/curriculum",
					component: CurriculumPage,
				},
			],
		},
		{
			path: "*",
			component: NotFoundPage,
		},
	],
});

export default Router;
export const { paths } = Router;
