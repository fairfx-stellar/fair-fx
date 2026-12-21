/** A site other than the API's, as a page there would name itself. */
const OTHER_SITE = "https://dashboard.example";

/** The answer of the API at `apiUrl` to a GET of `path` with `query`, asked as a page on another site would. */
export async function getLive(
  apiUrl: string,
  path: string,
  query: Record<string, string> = {},
): Promise<Response> {
  const url = new URL(path, apiUrl);
  url.search = new URLSearchParams(query).toString();

  return fetch(url, { headers: { origin: OTHER_SITE } });
}

/** The JSON of `response`, after checking that it is a 200 a page on another site may read. */
export async function readableJson(response: Response): Promise<unknown> {
  expect(response.status).toBe(200);
  expect(response.headers.get("access-control-allow-origin")).toBe("*");

  return response.json();
}
