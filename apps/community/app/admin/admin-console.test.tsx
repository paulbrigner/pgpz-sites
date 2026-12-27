import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const featureEnabled = vi.hoisted(() => vi.fn());
vi.mock("@/config/features", () => ({
  isFeatureEnabled: featureEnabled,
}));
vi.mock("./admin-client", () => ({ default: () => <div>User panel</div> }));
vi.mock("@/components/admin/AccessLogPanel", () => ({ AccessLogPanel: () => <div>Access panel</div> }));
vi.mock("@/components/admin/NewsletterMailer", () => ({ NewsletterMailer: () => <div>Newsletter panel</div> }));
vi.mock("@/components/admin/PolicyUpdateMailer", () => ({ PolicyUpdateMailer: () => <div>Update panel</div> }));
vi.mock("@/components/admin/ReferralProgramPanel", () => ({ ReferralProgramPanel: () => <div>Referral panel</div> }));
vi.mock("@/components/admin/SignupNotificationsPanel", () => ({ SignupNotificationsPanel: () => <div>Notification panel</div> }));
vi.mock("@/components/admin/PublicFileLibraryPanel", () => ({ PublicFileLibraryPanel: () => <div>Public file library panel</div> }));

import { AdminConsole } from "./admin-console";

describe("Community admin console", () => {
  beforeEach(() => {
    featureEnabled.mockReturnValue(true);
  });
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("keeps membership management available without the retired editorial tab", () => {
    render(<AdminConsole initialUpdates={[]} currentAdminId="admin-1" />);

    expect(screen.getByText("User panel")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Topic Briefings/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /User management/i }).parentElement)
      .toHaveClass("xl:grid-cols-4");
  });

  it("opens the public file library", async () => {
    const user = userEvent.setup();
    render(<AdminConsole initialUpdates={[]} currentAdminId="admin-1" />);

    await user.click(screen.getByRole("button", { name: /Public files/i }));
    expect(screen.getByText("Public file library panel")).toBeInTheDocument();
  });

  it("hides the public file library when the registered feature is off", () => {
    featureEnabled.mockImplementation((feature: string) => feature !== "publicFiles");
    render(<AdminConsole initialUpdates={[]} currentAdminId="admin-1" />);

    expect(screen.queryByRole("button", { name: /Public files/i })).not.toBeInTheDocument();
    expect(screen.queryByText("Public file library panel")).not.toBeInTheDocument();
  });
});
