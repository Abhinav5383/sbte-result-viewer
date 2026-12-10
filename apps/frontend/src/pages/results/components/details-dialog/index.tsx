import type { TStudentDetailResponse } from "@app/shared/dto";
import type { JSX } from "@solidjs/web";
import { Errored, Loading, Show } from "solid-js";
import { XIcon } from "~/components/icons/lucide";
import { Button } from "~/components/ui/button";
import { Dialog } from "~/components/ui/dialog";
import BouncingDotsLoader from "~/components/ui/loaders/bouncing-dots";
import { useResultDetail as useStudentResults } from "~/hooks/use-result-detail";
import { ResultDetailDialog } from "./dialog";

interface DetailsDialogProps {
	open: boolean;
	onClose: () => void;
	roll: string | null;
	setRoll: (r: string) => void;
}

export function DetailsDialog(props: DetailsDialogProps) {
	const { regNo, student, activeResult } = useStudentResults(() => props.roll || null);

	return (
		<Dialog open={props.open} onClose={props.onClose} dialogProps={{ class: "rounded-xl" }}>
			<Errored
				fallback={(err) => (
					<DialogMessage error onClose={props.onClose}>
						{errorMessage(err())}
					</DialogMessage>
				)}
			>
				<Loading
					on={regNo()}
					fallback={
						<DialogMessage>
							<BouncingDotsLoader class="w-24 text-accent-fg" />
							<span class="text-sm font-semibold italic">Loading result...</span>
						</DialogMessage>
					}
				>
					<Show
						when={activeResult()}
						fallback={
							<DialogMessage error onClose={props.onClose}>
								Result not found
							</DialogMessage>
						}
					>
						{(activeRes) => (
							<ResultDetailDialog
								data={student() as TStudentDetailResponse}
								activeResult={activeRes()}
								onRollChange={props.setRoll}
							/>
						)}
					</Show>
				</Loading>
			</Errored>

			<div class="absolute inset-bs-5 inset-e-4 flex items-center gap-2">
				<Button
					variant="secondary"
					size="icon"
					class="rounded-full bg-surface text-normal-fg hover:text-accent-fg"
					onClick={props.onClose}
				>
					<XIcon />
				</Button>
			</div>
		</Dialog>
	);
}

function errorMessage(err: unknown) {
	return err instanceof Error ? err.message : "Failed to load result";
}

function DialogMessage(props: { children: JSX.Element; error?: boolean; onClose?: () => void }) {
	return (
		<div class="flex flex-col items-center justify-center gap-4 py-24 px-6 min-h-[360px] text-dim-fg">
			<Show when={props.error} fallback={props.children}>
				<span class="text-lg font-semibold text-rose-600 dark:text-rose-400">
					{props.children}
				</span>
				<Button variant="primary-alt" onClick={props.onClose}>
					Close
				</Button>
			</Show>
		</div>
	);
}
