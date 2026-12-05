import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

interface LinkProps extends Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
	href: string;
}

export function Link(props: LinkProps) {
	const rest = omit(props, "href");

	return <a {...rest} href={withBase(props.href)} />;
}

function withBase(href: string) {
	return href.startsWith("/") ? BASE_PATH + href : href;
}

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, "");
