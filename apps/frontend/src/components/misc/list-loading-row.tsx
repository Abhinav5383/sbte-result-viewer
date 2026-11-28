import { Show } from "solid-js";
import BouncingDotsLoader from "~/components/ui/loaders/bouncing-dots";

export function ListLoadingRow(props: { loading: boolean; label?: string }) {
	return (
		<Show when={props.loading}>
			<div
				role="status"
				class="col-span-full flex flex-col items-center justify-center gap-2 py-6 text-dim-fg border-be-[0.07rem] border-border"
			>
				<BouncingDotsLoader class="h-12 text-accent-fg" />
				<span class="text-xs font-semibold italic">{props.label ?? "Loading more..."}</span>
			</div>
		</Show>
	);
}
