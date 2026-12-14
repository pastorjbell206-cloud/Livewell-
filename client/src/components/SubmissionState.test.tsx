import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { EmailResults } from "./EmailResults";
import { NotificationsAdmin } from "@/pages/admin/NotificationsAdmin";
import { AdminSyncPanel } from "./AdminSyncPanel";

const { toast, refetch } = vi.hoisted(() => ({ toast: vi.fn(), refetch: vi.fn() }));
vi.mock("@/contexts/ToastContext", () => ({ useToast: () => ({ addToast: toast }) }));
vi.mock("@/components/AdminLayout", () => ({ default: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    notifications: {
      listAll: { useQuery: () => ({ data: [{ id: 7, title: "Example", message: "Test", createdAt: 0 }], refetch }) },
      create: { useMutation: () => ({}) },
    },
    feedSync: {
      getStatus: { useQuery: () => ({ data: { schedule: "Manual", sources: [{ status: "idle" }] } }) },
      syncSource: { useMutation: () => ({}) },
      syncAll: { useMutation: () => ({}) },
    },
  },
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const cases = [
  { status: 401, body: "{}", saved: false },
  { status: 500, body: '{"ok":true}', saved: false },
  { status: 200, body: "<html>Fallback</html>", saved: false },
  { status: 200, body: '{"ok":false}', saved: false },
  { status: 200, body: '{"ok":true}', saved: true },
];

describe("Confirmed writes", () => {
  it.each(cases)("checks the result response $status $body", async ({ status, body, saved }) => {
    const fetch = vi.fn().mockResolvedValue(new Response(body, { status }));
    vi.stubGlobal("fetch", fetch);
    render(<EmailResults toolName="Sample" resultsSummary="Synthetic response" />);
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "reader@example.invalid" } });
    const submit = screen.getByRole("button", { name: "Keep on file" });
    fireEvent.click(submit);
    fireEvent.click(submit);
    expect(fetch).toHaveBeenCalledTimes(1);
    if (saved) expect(await screen.findByRole("status")).toHaveTextContent("On file with us");
    else {
      expect(await screen.findByRole("alert")).toHaveTextContent("confirm");
      expect(screen.getByLabelText("Email address")).toHaveAccessibleDescription(/confirm/);
    }
  });

  it.each(cases)("checks removal confirmation $status $body", async ({ status, body, saved }) => {
    vi.stubGlobal("confirm", () => true);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(body, { status })));
    render(<NotificationsAdmin />);
    fireEvent.click(screen.getByTitle("Delete"));
    await waitFor(() => expect(toast).toHaveBeenCalledWith(expect.objectContaining({ type: saved ? "success" : "error" })));
    expect(refetch).toHaveBeenCalledTimes(saved ? 1 : 0);
  });

  it("offers manual import when scheduled feeds are unavailable", () => {
    render(<AdminSyncPanel />);
    expect(screen.getByRole("link", { name: "Import from Substack" })).toHaveAttribute("href", "/admin/import-substack");
    expect(screen.queryByText(/automatically synced/i)).toBeNull();
  });
});
