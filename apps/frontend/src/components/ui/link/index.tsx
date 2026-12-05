import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

interface LinkProps extends Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
	href: string;
}

export function Link(props: LinkProps) {
	const rest = omit(props, "href");

	return <a {...rest} href={withBase(props.href)} />;
}

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, "");
function withBase(href: string) {
	if (href.startsWith("//")) return href;
	if (href.startsWith(BASE_PATH)) return href;

	return BASE_PATH + href;
}
