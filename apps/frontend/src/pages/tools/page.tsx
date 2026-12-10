import { For } from "solid-js";
import { ChevronRightIcon } from "~/components/icons/chevron-right";
import { PageMeta } from "~/components/misc/page-meta";
import { Link } from "~/components/ui/link";
import { paths } from "~/routes";

import "./styles.css";

export function ToolsPage() {
	const tools = [
		{
			name: "Leaderboard",
			path: paths.leaderboard(),
			desc: "Explore top-ranked students across colleges and semesters with averaged marks and SGPA.",
		},
		{
			name: "CSV Export",
			path: paths.tools["csv-export"](),
			desc: "Export results to CSV format for further analysis or record-keeping.",
		},
		{
			name: "Previous Year Questions",
			path: paths.tools.pyq(),
			desc: "Browse and download previous year question papers by branch, semester and exam year.",
		},
		{
			name: "Curriculum",
			path: paths.tools.curriculum(),
			desc: "Find the syllabus PDF for any branch, semester and subject code.",
		},
	];

	return (
		<main class="p-8 grid gap-4 content-start bg-app">
			<PageMeta
				title="Tools | SBTE Results Viewer"
				description="Extra tools"
				path={paths.tools()}
			/>
			<h1 class="text-5xl font-bold text-normal-fg">Tools</h1>
			<ul class="tools-list grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))]">
				<For each={tools}>
					{(tool) => (
						<li class="grid">
							<Link href={tool.path} class="tool-link grid p-1">
								<div class="grid p-4 bg-surface rounded-lg border border-border-subtle hover:shadow-xl focus-visible:shadow-xl">
									<h2 class="flex justify-between text-lg font-semibold">
										{tool.name}
										<ChevronRightIcon />
									</h2>

									<p class="text-dim-fg">{tool.desc}</p>
								</div>
							</Link>
						</li>
					)}
				</For>
			</ul>
		</main>
	);
}
