import type { JSX } from "@solidjs/web";
import { createEffect, createSignal } from "solid-js";
import "./styles.css";

interface DialogProps {
	open: boolean;
	onClose: () => void;
	children: JSX.Element;
	dialogProps?: JSX.DialogHtmlAttributes<HTMLDialogElement>;
}

export function Dialog(props: DialogProps) {
	const [dialogRef, setDialogRef] = createSignal<HTMLDialogElement | null>(null);

	createEffect(
		() => ({ dialog: dialogRef(), open: props.open }),
		({ dialog, open }) => {
			if (!dialog) return;
			if (open && !dialog.open) dialog.showModal();
			if (!open && dialog.open) dialog.close();
		},
	);

	return (
		<dialog
			onClose={(e) => {
				e.preventDefault();
				props.onClose();
			}}
			onKeyDown={(e) => {
				if (e.key === "Escape") props.onClose();
			}}
			onClick={(e) => {
				if (e.target === e.currentTarget) {
					e.stopPropagation();
					props.onClose();
				}
			}}
			{...props.dialogProps}
			ref={setDialogRef}
			class={`__dialog ${props.dialogProps?.class ?? ""}`}
		>
			{props.children}
		</dialog>
	);
}
