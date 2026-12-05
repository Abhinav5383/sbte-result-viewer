import { PageMeta } from "~/components/misc/page-meta";
import { Link } from "~/components/ui/link";

export default function NotFoundPage() {
	return (
		<main class="grid place-content-center place-items-center gap-6">
			<PageMeta
				title="Page not found | SBTE Results Viewer"
				description="This page doesn't exist."
				noindex
			/>
			<h1 class="text-center text-4xl font-bold text-dim-fg">404 | Page Not Found!</h1>

			<Link href="/" class="text-xl">
				Home Page
			</Link>
		</main>
	);
}
