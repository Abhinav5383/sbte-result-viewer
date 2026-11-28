// Bump after a backwards incompatible API change
// Used to invalidate HTTP caches
export const API_REVISION = 2;
export const API_REVISION_HEADER = "X-Api-Revision";

export function resultDownloadUrl(roll: string) {
	return `https://sbte-api.anantdrishti.com/util/downloadResult?rollNumber=${roll}`;
}
