import { Link, Meta, Title } from "@solidjs/meta";
import { Show } from "solid-js";

const SITE_URL = "https://sbte-results.kabhinav.dev";
const ROOT_PATH = `${import.meta.env.BASE_URL.replace(/\/$/, "")}/`;

interface PageMetaProps {
	title: string;
	description: string;
	path?: string;
	noindex?: boolean;
}

export function PageMeta(props: PageMetaProps) {
	return (
		<>
			<Title>{props.title}</Title>
			<Meta name="description" content={props.description} />

			<Show
				when={!props.noindex && props.path !== undefined}
				fallback={<Meta name="robots" content="noindex" />}
			>
				<Link rel="canonical" href={canonicalUrl(props.path ?? ROOT_PATH)} />
			</Show>
		</>
	);
}

function canonicalUrl(path: string) {
	const normalized = path === ROOT_PATH || !path.endsWith("/") ? path : path.slice(0, -1);
	return SITE_URL + normalized;
}
