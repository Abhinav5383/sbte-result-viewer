import { onSettled } from "solid-js";
import RootLayout from "./pages/layout";
import Router from "./routes";

import "./app.css";

export default function App() {
	onSettled(() => {
		// remove default meta tags, @solidjs/meta manages those after App mounts
		for (const el of document.querySelectorAll("[data-initial-meta]")) el.remove();
	});

	return <Router>{(props) => <RootLayout>{props.children}</RootLayout>}</Router>;
}
