export function migrateHashUrl() {
	if (!window.location.hash.startsWith("#/")) return;

	const base = import.meta.env.BASE_URL.replace(/\/$/, "");
	window.history.replaceState(null, "", base + window.location.hash.slice(1));
}
