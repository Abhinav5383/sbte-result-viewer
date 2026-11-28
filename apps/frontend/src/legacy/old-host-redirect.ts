const OLD_HOSTS = ["abhinav5383.github.io"];
const CURRENT_HOST = "https://sbte-results.kabhinav.dev";

export function redirectOldHost(): boolean {
	if (!OLD_HOSTS.includes(window.location.hostname)) return false;

	const base = import.meta.env.BASE_URL.replace(/\/$/, "");
	const { pathname, search, hash } = window.location;
	const path = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname;

	const url = `${CURRENT_HOST}${path}${search}${hash}`;
	console.log("Redirecting to: ", url);
	window.location.replace(url);
	return true;
}
