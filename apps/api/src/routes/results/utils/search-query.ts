export function formatSearchQuery(q: string) {
	q = q.trim();

	if (isAllDigits(q)) {
		return {
			// The full roll for a specific exam is 12 digits but the first two digits are semester and attempt count
			// which many users seem to fill incorrectly, so the easiest thing for me to do is just strip out
			// those first 2 digits (the rest of the roll is enough to uniquely identify a student, so at worst
			// someone will get 6 items back instead of 1, not the end of the world)
			q: q.length >= 12 ? q.slice(2) : q,
			isRoll: true,
		};
	}

	return {
		q,
		isRoll: false,
	};
}

function isAllDigits(str: string) {
	return /^[0-9]+$/.test(str);
}
