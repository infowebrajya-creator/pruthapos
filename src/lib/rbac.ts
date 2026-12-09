import { UserProfile, UserRole, PermissionKey } from "../types";

export const ALL_PAGE_ACCESS_KEYS = [
  { key: "pos", label: "POS Billing" },
  { key: "tables", label: "Tables & QR" },
  { key: "orders", label: "Orders & KDS" },
  { key: "menu", label: "Menu Catalog" },
  { key: "reports", label: "Reports & Analytics" },
  { key: "catering", label: "Catering Inquiries" },
  { key: "settings", label: "Settings" },
  { key: "staff_panel", label: "Admin Staff Panel" },
] as const;

export const ALL_ACTION_PERMISSION_KEYS: { key: PermissionKey; label: string }[] = [
  { key: "pos.edit_price", label: "Edit Selling Price" },
  { key: "pos.apply_discount", label: "Apply Discounts" },
  { key: "order.cancel", label: "Cancel / Reject Order" },
  { key: "payment.refund", label: "Verify UPI / Refunds" },
  { key: "reports.export_pdf", label: "Export / Backup Data" },
  { key: "settings.edit", label: "Edit Store & Website" },
];

export const ROLE_PRESETS: Record<
  UserRole,
  { pageAccess: string[]; actionPermissions: PermissionKey[] }
> = {
  Owner: {
    pageAccess: ALL_PAGE_ACCESS_KEYS.map((p) => p.key),
    actionPermissions: ALL_ACTION_PERMISSION_KEYS.map((a) => a.key),
  },
  Admin: {
    pageAccess: ALL_PAGE_ACCESS_KEYS.map((p) => p.key),
    actionPermissions: ALL_ACTION_PERMISSION_KEYS.map((a) => a.key),
  },
  Manager: {
    pageAccess: ["pos", "tables", "orders", "menu", "reports", "catering", "settings"],
    actionPermissions: ["pos.edit_price", "pos.apply_discount", "order.cancel", "payment.refund", "reports.export_pdf"],
  },
  Cashier: {
    pageAccess: ["pos", "tables", "orders"],
    actionPermissions: ["pos.apply_discount", "payment.refund"],
  },
  Staff: {
    pageAccess: ["pos", "tables", "orders"],
    actionPermissions: [],
  },
};

export const DEFAULT_USER: UserProfile = {
  id: "USER-001",
  name: "Owner",
  email: "admin@webrajya.com",
  phone: "",
  role: "Owner",
  pin: "1234",
  status: "Active",
  pageAccess: ROLE_PRESETS.Owner.pageAccess,
  actionPermissions: ROLE_PRESETS.Owner.actionPermissions,
  createdAt: "2024-01-01T08:00:00Z",
};

export const DEFAULT_STAFF: UserProfile[] = [DEFAULT_USER];

const STAFF_STORAGE_KEY = "ij_staff_accounts";
const ACTIVE_STAFF_ID_KEY = "ij_active_staff_id";

export class AuthService {
  static getStaff(): UserProfile[] {
    if (typeof window === "undefined") return DEFAULT_STAFF;
    try {
      const raw = localStorage.getItem(STAFF_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(DEFAULT_STAFF));
        return DEFAULT_STAFF;
      }
      const parsed: UserProfile[] = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_STAFF;
    } catch {
      return DEFAULT_STAFF;
    }
  }

  static getStaffMembers(): UserProfile[] {
    return this.getStaff();
  }

  static saveStaff(staffList: UserProfile[]): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(staffList));
    window.dispatchEvent(new Event("staff_updated"));
    if (window.location.protocol.startsWith("http")) {
      fetch("/api/pos/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(staffList),
      }).catch(() => {});
    }
  }

  static async fetchStaffFromServer(): Promise<UserProfile[]> {
    if (typeof window === "undefined" || !window.location.protocol.startsWith("http")) {
      return this.getStaff();
    }
    try {
      const res = await fetch("/api/pos/staff");
      if (res.ok) {
        const list: UserProfile[] = await res.json();
        if (Array.isArray(list) && list.length > 0) {
          localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(list));
          return list;
        }
      }
    } catch {
      // fallback to local
    }
    return this.getStaff();
  }

  static setActiveUserById(userId: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(ACTIVE_STAFF_ID_KEY, userId);
  }

  static getActiveUser(): UserProfile {
    if (typeof window === "undefined") return DEFAULT_USER;
    const activeId = localStorage.getItem(ACTIVE_STAFF_ID_KEY);
    const list = this.getStaff();
    if (activeId) {
      const found = list.find((u) => u.id === activeId);
      if (found) return found;
    }
    return list[0] || DEFAULT_USER;
  }

  static getActiveStaff(): UserProfile {
    return this.getActiveUser();
  }

  static loginWithPin(pin: string): { success: boolean; user?: UserProfile; error?: string } {
    const cleanPin = pin.trim();
    const list = this.getStaff();
    const match = list.find((u) => (u.pin || "") === cleanPin);
    if (!match) {
      return { success: false, error: "Invalid staff PIN. Please try again." };
    }
    if (match.status === "Inactive") {
      return { success: false, error: "This staff account is currently deactivated. Contact the Owner." };
    }
    this.setActiveUserById(match.id);
    return { success: true, user: match };
  }

  static can(user?: UserProfile | null, permission?: PermissionKey): boolean {
    const target = user || this.getActiveUser();
    if (!permission) return true;
    if (target.role === "Owner" || target.role === "Admin") return true;
    return Boolean(target.actionPermissions?.includes(permission));
  }

  static canCurrent(permission?: PermissionKey): boolean {
    return this.can(this.getActiveUser(), permission);
  }

  static hasPermission(permission?: PermissionKey): boolean {
    return this.can(this.getActiveUser(), permission);
  }

  static canAccessTab(tabKey: string): boolean {
    const user = this.getActiveUser();
    if (user.role === "Owner" || user.role === "Admin") return true;
    const access = user.pageAccess || ROLE_PRESETS[user.role]?.pageAccess || [];
    if (tabKey === "analytics" || tabKey === "dashboard") {
      return access.includes("reports") || access.includes("pos");
    }
    if (tabKey === "history") return access.includes("orders");
    if (tabKey === "visual_tables") return access.includes("tables");
    if (tabKey === "kitchen") return access.includes("orders");
    if (tabKey === "printers" || tabKey === "supabase") return access.includes("settings");
    return access.includes(tabKey);
  }
}

export const RBACService = AuthService;
