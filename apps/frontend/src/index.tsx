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
}

init();
