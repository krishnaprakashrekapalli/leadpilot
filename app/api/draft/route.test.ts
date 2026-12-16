import { describe, it, expect, vi, beforeEach } from "vitest";

// A fake Supabase "single()" result that each test can control
const { single } = vi.hoisted(() => ({ single: vi.fn() }));

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: () => ({ select: () => ({ eq: () => ({ single }) }) }),
  }),
}));

import { POST } from "./route";

const fetchMock = vi.fn();

function makeRequest(body: unknown, token?: string) {
  return new Request("http://localhost/api/draft", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/draft", () => {
  beforeEach(() => {
    single.mockReset();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    process.env.NEXT_PUBLIC_SUPABASE_URL = "http://supabase.test";
    process.env.NEXT_PUBLIC_SUPABASE_KEY = "test-key";
    process.env.N8N_DRAFT_WEBHOOK_URL = "http://n8n.test/hook";
  });

  it("rejects a request with no login token", async () => {
    const res = await POST(makeRequest({ leadId: "abc" }));
    expect(res.status).toBe(400);
  });

  it("rejects a request with no lead id", async () => {
    const res = await POST(makeRequest({}, "token"));
    expect(res.status).toBe(400);
  });

  it("returns 404 and never calls n8n when the lead is not the user's", async () => {
    single.mockResolvedValue({ data: null, error: { message: "no rows" } });

    const res = await POST(makeRequest({ leadId: "abc" }, "token"));

    expect(res.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 502 when n8n fails", async () => {
    single.mockResolvedValue({ data: { id: "abc" }, error: null });
    fetchMock.mockResolvedValue({ ok: false });

    const res = await POST(makeRequest({ leadId: "abc" }, "token"));

    expect(res.status).toBe(502);
  });

  it("returns 502 when n8n is unreachable", async () => {
    single.mockResolvedValue({ data: { id: "abc" }, error: null });
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    const res = await POST(makeRequest({ leadId: "abc" }, "token"));

    expect(res.status).toBe(502);
  });

  it("calls n8n with the lead id when the user owns the lead", async () => {
    single.mockResolvedValue({ data: { id: "abc" }, error: null });
    fetchMock.mockResolvedValue({ ok: true });

    const res = await POST(makeRequest({ leadId: "abc" }, "token"));

    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://n8n.test/hook",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ lead_id: "abc" }),
      })
    );
  });
});