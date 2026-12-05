import GithubIcon from "~/components/icons/github";
import { ThemeToggle } from "~/components/misc/theme-toggle";
import { Link } from "~/components/ui/link";
import { paths } from "~/routes";

import "./styles.css";

export default function Navbar() {
	return (
		<header class="page-header grid py-4">
			<nav class="flex items-center justify-between gap-x-4 flex-wrap px-8 text-accent-bg-text">
				<Link href="/" style="color: unset; text-decoration: unset;">
					<span class="block py-1 px-2 font-extrabold text-2xl">SBTE Exam Results</span>
				</Link>

				<div class="links flex flex-wrap justify-center items-center">
					<Link href={paths()} class="nav-target nav-home">
						Results
					</Link>

					<Link href={paths.leaderboard()} class="nav-target">
						Leaderboard
					</Link>

					<Link href={paths.about()} class="nav-target">
						About
					</Link>

					<Link href={paths.tools()} class="nav-target">
						Tools
					</Link>

					<a
						target="_blank"
						rel="noopener noreferrer"
						href="https://github.com/Abhinav5383/sbte-result-viewer"
						class="nav-target"
					>
						<GithubIcon class="fill-current" />
						<span class="font-semibold">Source Code</span>
					</a>

					<div class="ps-2 flex items-center">
						<ThemeToggle />
					</div>
				</div>
			</nav>
		</header>
	);
}
