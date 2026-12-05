import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, untrack } from "solid-js";

interface ResultTableContentsProps<T> {
	defaultRowHeight?: number;
	rowHeight?: number;
	items: T[];
	itemKey?: (item: T) => string | number;
	RowComponent?: (props: { item: T; index: number; class: string }) => JSX.Element;
	children?: (item: T, index: number) => JSX.Element;
	containerProps?: JSX.HTMLAttributes<HTMLDivElement>;
	scrollElement?: HTMLElement;
	onScrollBottom?: () => void;
}

const DEFAULT_ROW_HEIGHT = 52;
const ROW_CLASS = "virt-list-row";

export default function VirtualList<T>(props: ResultTableContentsProps<T>) {
	const initialHeight = props.rowHeight ?? props.defaultRowHeight ?? DEFAULT_ROW_HEIGHT;
	const [rowHeight, setRowHeight] = createSignal<number>(initialHeight);
	const [containerRef, setContainerRef] = createSignal<HTMLDivElement | undefined>();

	const [scroll, setScroll] = createSignal({
		y: 0,
		vh: typeof window !== "undefined" ? window.innerHeight : 800,
	});

	const visibleIndices = createMemo(
		() => {
			const rH = rowHeight();
			const { y, vh } = scroll();
			const total = props.items.length;

			const rowsPerViewport = Math.ceil(vh / rH);
			const overscan = Math.max(rowsPerViewport * 2, 25);

			const startIndex = Math.floor(y / rH);
			const endIndex = Math.ceil((y + vh) / rH);

			const end = Math.min(total - 1, endIndex + overscan);
			const start = Math.max(0, Math.min(end, startIndex - overscan));
			return { start, end };
		},
		{ equals: (a, b) => a.start === b.start && a.end === b.end },
	);

	function measureScroll(container: HTMLElement) {
		const y = Math.max(0, -container.getBoundingClientRect().top);
		const vh = window.innerHeight;
		setScroll((prev) => (prev.y === y && prev.vh === vh ? prev : { y, vh }));
	}

	function measureRowHeight(container: HTMLElement) {
		const row = container.querySelector<HTMLElement>(`.${ROW_CLASS}`);
		const height = row?.getBoundingClientRect().height;
		if (height) setRowHeight(height);
	}

	createEffect(
		() => ({ el: props.scrollElement, container: containerRef() }),
		({ el, container }) => {
			if (!container) return;

			const scroller = el ?? window;
			const onScroll = () => measureScroll(container);
			scroller.addEventListener("scroll", onScroll, { passive: true });

			container.style.overflowAnchor = "none";
			const observer = new ResizeObserver(() => {
				measureRowHeight(container);
				measureScroll(container);
			});
			observer.observe(container);

			measureRowHeight(container);
			measureScroll(container);

			return () => {
				scroller.removeEventListener("scroll", onScroll);
				observer.disconnect();
			};
		},
	);

	createEffect(
		() => ({
			start: visibleIndices().start,
			end: visibleIndices().end,
			rH: rowHeight(),
			total: props.items.length,
			el: containerRef(),
		}),
		({ start, end, rH, total, el }) => {
			if (!el) return;
			el.style.paddingTop = `${start * rH}px`;
			el.style.paddingBottom = `${Math.max(0, (total - (end + 1)) * rH)}px`;
		},
	);

	createEffect(
		() => ({ total: props.items.length, container: containerRef() }),
		({ container }) => {
			if (container) measureScroll(container);
		},
	);

	createEffect(
		() => ({
			end: visibleIndices().end,
			total: props.items.length,
			onScrollBottom: props.onScrollBottom,
		}),
		({ end, total, onScrollBottom }) => {
			if (total > 0 && end >= total - 50) untrack(() => onScrollBottom?.());
		},
	);

	const visibleItems = createMemo(() => {
		const items: T[] = [];
		const start = visibleIndices().start;
		const end = Math.min(props.items.length - 1, visibleIndices().end);
		for (let i = start; i <= end; i++) {
			const item = props.items[i];
			if (item !== undefined) items.push(item);
		}
		return items;
	});

	return (
		<div {...props.containerProps} ref={setContainerRef}>
			<For each={visibleItems()} keyed={(item) => props.itemKey?.(item) ?? item}>
				{(item, localIdx) => {
					const index = () => visibleIndices().start + localIdx();

					if (props.children) {
						return <>{props.children(item(), index())}</>;
					}
					if (props.RowComponent) {
						return (
							<props.RowComponent item={item()} index={index()} class={ROW_CLASS} />
						);
					}
					return null;
				}}
			</For>
		</div>
	);
}
