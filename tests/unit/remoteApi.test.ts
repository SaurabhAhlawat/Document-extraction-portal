import { callRemoteApi } from "@/lib/server/remoteApi";

describe("callRemoteApi", () => {
  const mockResponse = { userId: 1, id: 1, title: "test", body: "content" };

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("returns parsed JSON on success", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    });

    const result = await callRemoteApi();
    expect(result).toEqual(mockResponse);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it("throws when remote API returns non-ok status", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });

    await expect(callRemoteApi()).rejects.toThrow("Remote API returned 500");
  });
});
