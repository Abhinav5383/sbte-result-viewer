import RootLayout from "./pages/layout";
import Router from "./routes";

import "./app.css";

export default function App() {
	return <Router>{(props) => <RootLayout>{props.children}</RootLayout>}</Router>;
}
