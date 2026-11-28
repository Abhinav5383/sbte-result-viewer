import { useLocation } from "@solidjs/router";
import { type JSX, Show } from "solid-js";
import Navbar from "~/components/navbar";
import BouncingDotsLoader from "~/components/ui/loaders/bouncing-dots";
import { useMeta } from "~/hooks/use-meta";

export default function RootLayout(props: { children: JSX.Element }) {
	const loc = useLocation();
	const meta = useMeta();

	const hadInitialQuery = loc.search.length > 0 || window.location.search.length > 0;
	const shouldWaitForMeta = () => hadInitialQuery && meta.loading() && !meta.error();

	return (
		<div class="min-h-screen min-h-lvh grid grid-cols-1 grid-rows-[auto_1fr_auto]">
			<Navbar />
			<Show
				when={!shouldWaitForMeta()}
				fallback={
					<div class="flex flex-col items-center justify-center min-h-[60svh] py-20 text-dim-fg gap-4">
						<BouncingDotsLoader class="w-24 text-accent-fg" />
					</div>
				}
			>
				{props.children}
			</Show>
			<Footer />
		</div>
	);
}

function Footer() {
	return (
		<footer
			id="footer"
			class="bg-zinc-900 text-zinc-50 dark:bg-surface dark:text-dim-fg dark:border-t dark:border-border-subtle py-4 px-8 grid gap-3 place-items-center"
		>
			<div class="grid place-items-center text-center">
				<span>
					COPYRIGHT &copy; {new Date().getFullYear()}{" "}
					<a class="text-accent-fg-light" href="https://github.com/Abhinav5383">
						Abhinav5383
					</a>
				</span>
				<span>Licensed under the GNU Affero General Public License v3.0</span>
			</div>
		</footer>
	);
}
