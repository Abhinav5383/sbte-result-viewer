import type { JSX } from "@solidjs/web";
import { createSignal } from "solid-js";
import ChevronDown from "~/components/icons/chevron-down";
import { Button } from "~/components/ui/button";

interface CollapsibleFiltersProps {
	class?: string;
	children: JSX.Element;
}

export function CollapsibleFilters(props: CollapsibleFiltersProps) {
	let filterBottomRef: HTMLDivElement | undefined;
	const [expanded, setExpanded] = createSignal(false);

	function revealFocused(e: FocusEvent) {
		if (expanded() || !filterBottomRef || !(e.target instanceof HTMLElement)) return;
		if (filterBottomRef.getClientRects().length === 0) return;

		const visibleBottom = filterBottomRef.getBoundingClientRect().top;
		if (e.target.getBoundingClientRect().bottom > visibleBottom) setExpanded(true);
	}

	return (
		<div
			data-expanded={expanded()}
			class="group relative grid [--clip:14.5rem] [--band:3.5rem] grid-rows-[minmax(calc(var(--clip)+var(--band)),0fr)] data-expanded:grid-rows-[minmax(calc(var(--clip)+var(--band)),1fr)] transition-[grid-template-rows] duration-300 ease-out @min-desktop:block"
		>
			<div
				onFocusIn={revealFocused}
				class="min-h-0 overflow-clip [clip-path:inset(0_0_var(--band)_0)] group-data-expanded:[clip-path:inset(0_0_0_0)] transition-[clip-path] duration-300 ease-out @min-desktop:overflow-visible @min-desktop:[clip-path:none]"
			>
				<div class={props.class}>{props.children}</div>
			</div>

			<div
				aria-hidden="true"
				class="absolute inset-x-0 bottom-(--band) h-10 bg-linear-to-b from-transparent to-app transition-opacity duration-300 group-data-expanded:pointer-events-none group-data-expanded:opacity-0 @min-desktop:hidden"
			/>

			<div
				ref={filterBottomRef}
				class="pointer-events-none absolute inset-x-0 bottom-0 grid h-(--band) justify-items-center items-start @min-desktop:hidden"
			>
				<ShowMoreButton onClick={() => setExpanded(true)} />
			</div>
		</div>
	);
}

function ShowMoreButton(props: { onClick: () => void }) {
	return (
		<Button
			variant="primary-alt"
			size="sm"
			onClick={props.onClick}
			class="pointer-events-auto gap-2 rounded-full transition-[opacity,visibility] duration-200 group-data-expanded:invisible group-data-expanded:opacity-0"
		>
			More filters & sort
			<ChevronDown />
		</Button>
	);
}
