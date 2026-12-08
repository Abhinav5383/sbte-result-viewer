import { render } from "@solidjs/web";
import App from "./app";
import { migrateHashUrl } from "./legacy/migrate-hash-url";
import { redirectOldHost as redirectToNewHost } from "./legacy/old-host-redirect";

import "./index.css";

function init() {
	if (redirectToNewHost()) return;
	migrateHashUrl();

	const root = document.getElementById("root");
	if (!root) {
		console.error("Couldn't find element #root to mount <App />");
		return;
	}

	render(() => <App />, root);
	loadAnalytics();
}

init();

function loadAnalytics() {
	if (import.meta.env.DEV === true) return;

	const ANALYTICS_HOST = "https://dash.kabhinav.dev";
	const ANALYTICS_WEBSITE_ID = "59335c33-f348-42b0-ac1f-028479efdd11";

	const scripts = [
		{ src: `${ANALYTICS_HOST}/script.js`, hostUrl: ANALYTICS_HOST },
		{ src: `${ANALYTICS_HOST}/recorder.js`, hostUrl: undefined },
	];

	for (const { src, hostUrl } of scripts) {
		const script = document.createElement("script");
		script.defer = true;
		script.src = src;
		script.dataset.websiteId = ANALYTICS_WEBSITE_ID;
		if (hostUrl) script.dataset.hostUrl = hostUrl;
		document.head.appendChild(script);
	}
}
