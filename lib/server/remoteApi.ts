const REMOTE_API_URL = "https://jsonplaceholder.typicode.com/posts/1";

export async function callRemoteApi(): Promise<unknown> {
  const response = await fetch(REMOTE_API_URL);

  if (!response.ok) {
    throw new Error(`Remote API returned ${response.status}`);
  }

  return response.json();
}
