import React, { useEffect, useState } from "react";
import { Shield, RefreshCw, UserPlus, Edit2, Trash2, CheckCircle2, XCircle, X } from "lucide-react";
import {
  RBACService,
  ALL_PAGE_ACCESS_KEYS,
  ALL_ACTION_PERMISSION_KEYS,
  ROLE_PRESETS,
} from "../lib/rbac";
import { UserProfile, UserRole, PermissionKey } from "../types";
import { LocalDB } from "../lib/db";

const ROLE_BADGE_STYLE: Record<string, string> = {
  Owner: "bg-purple-100 text-purple-800 border-purple-200",
  Admin: "bg-indigo-100 text-indigo-800 border-indigo-200",
  Manager: "bg-blue-100 text-blue-800 border-blue-200",
  Cashier: "bg-amber-100 text-amber-800 border-amber-200",
  Staff: "bg-stone-100 text-stone-700 border-stone-200",
};

export default function StaffRolesTab() {
  const [staffList, setStaffList] = useState<UserProfile[]>(() => RBACService.getStaff());
  const [loading, setLoading] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [role, setRole] = useState<UserRole>("Cashier");
  const [customRoleTitle, setCustomRoleTitle] = useState("");
  const [pageAccess, setPageAccess] = useState<string[]>(ROLE_PRESETS.Cashier.pageAccess);
  const [actionPermissions, setActionPermissions] = useState<PermissionKey[]>(
    ROLE_PRESETS.Cashier.actionPermissions
  );
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState("");

  const refreshStaff = async () => {
    setLoading(true);
    try {
      const list = await RBACService.fetchStaffFromServer();
      setStaffList(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshStaff();
    const onUpdate = () => setStaffList(RBACService.getStaff());
    window.addEventListener("staff_updated", onUpdate);
    return () => window.removeEventListener("staff_updated", onUpdate);
  }, []);

  const openAddModal = () => {
    setEditingStaff(null);
    setName("");
    setPin("");
    setRole("Cashier");
    setCustomRoleTitle("");
    setPageAccess([...ROLE_PRESETS.Cashier.pageAccess]);
    setActionPermissions([...ROLE_PRESETS.Cashier.actionPermissions]);
    setIsActive(true);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (member: UserProfile) => {
    setEditingStaff(member);
    setName(member.name);
    setPin(member.pin || "");
    setRole(member.role);
    setCustomRoleTitle(member.customRoleTitle || "");
    setPageAccess([...(member.pageAccess || ROLE_PRESETS[member.role]?.pageAccess || [])]);
    setActionPermissions([
      ...(member.actionPermissions || ROLE_PRESETS[member.role]?.actionPermissions || []),
    ]);
    setIsActive(member.status !== "Inactive");
    setFormError("");
    setIsModalOpen(true);
  };

  const handleRolePresetChange = (nextRole: UserRole) => {
    setRole(nextRole);
    const preset = ROLE_PRESETS[nextRole];
    if (preset) {
      setPageAccess([...preset.pageAccess]);
      setActionPermissions([...preset.actionPermissions]);
    }
  };

  const togglePageAccess = (key: string) => {
    setPageAccess((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleActionPerm = (key: PermissionKey) => {
    setActionPermissions((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSaveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!name.trim()) {
      setFormError("Staff Name is required.");
      return;
    }
    const cleanPin = pin.trim();
    if (!/^\d{4,6}$/.test(cleanPin)) {
      setFormError("PIN must be 4 to 6 digits.");
      return;
    }
    const duplicatePin = staffList.find(
      (s) => s.pin === cleanPin && s.id !== editingStaff?.id
    );
    if (duplicatePin) {
      setFormError(`PIN ${cleanPin} is already used by ${duplicatePin.name}.`);
      return;
    }

    if (editingStaff) {
      const updated = staffList.map((s) =>
        s.id === editingStaff.id
          ? {
              ...s,
              name: name.trim(),
              pin: cleanPin,
              role,
              customRoleTitle: customRoleTitle.trim() || undefined,
              pageAccess,
              actionPermissions,
              status: (isActive ? "Active" : "Inactive") as "Active" | "Inactive",
            }
          : s
      );
      RBACService.saveStaff(updated);
      setStaffList(updated);
      LocalDB.addAuditLog("Staff Updated", `Updated role & permissions for ${name.trim()} (${role})`, "Owner");
    } else {
      const newStaff: UserProfile = {
        id: `USER-${Date.now().toString().slice(-5)}`,
        name: name.trim(),
        email: `${name.trim().toLowerCase().replace(/\s+/g, ".")}@pruthacafe.com`,
        role,
        customRoleTitle: customRoleTitle.trim() || undefined,
        pin: cleanPin,
        status: isActive ? "Active" : "Inactive",
        pageAccess,
        actionPermissions,
        createdAt: new Date().toISOString(),
      };
      const updated = [...staffList, newStaff];
      RBACService.saveStaff(updated);
      setStaffList(updated);
      LocalDB.addAuditLog("Staff Created", `Created ${role} account for ${newStaff.name}`, "Owner");
    }

    setIsModalOpen(false);
  };

  const toggleStatus = (member: UserProfile) => {
    if (member.id === "USER-001") return;
    const nextStatus = member.status === "Inactive" ? "Active" : "Inactive";
    const updated = staffList.map((s) =>
      s.id === member.id ? { ...s, status: nextStatus as "Active" | "Inactive" } : s
    );
    RBACService.saveStaff(updated);
    setStaffList(updated);
  };

  const deleteMember = (member: UserProfile) => {
    if (member.id === "USER-001") return;
    if (!window.confirm(`Remove staff account "${member.name}"?`)) return;
    const updated = staffList.filter((s) => s.id !== member.id);
    RBACService.saveStaff(updated);
    setStaffList(updated);
  };

  const formatAccessSummary = (member: UserProfile) => {
    const keys = member.pageAccess || ROLE_PRESETS[member.role]?.pageAccess || [];
    const labels = ALL_PAGE_ACCESS_KEYS.filter((p) => keys.includes(p.key)).map((p) => p.label);
    return labels.length > 0 ? labels.join(" • ") : "No pages assigned";
  };

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5 text-left">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div className="flex items-start gap-2.5">
          <Shield className="w-5 h-5 text-[#C67C4E] mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-mono font-bold text-stone-900 uppercase tracking-wider">
              Admin Panel — Staff, Roles &amp; Permissions
            </h3>
            <p className="text-xs text-stone-500">
              Create Manager, Cashier, or custom Admin accounts and control exactly what each role can access.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refreshStaff}
            disabled={loading}
            className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-xs font-semibold text-stone-700 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2 rounded-xl bg-[#C67C4E] hover:bg-[#b06a3e] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Staff / Role</span>
          </button>
        </div>
      </div>

      {/* Staff List */}
      <div className="space-y-3">
        {staffList.map((member) => {
          const isMemberActive = member.status !== "Inactive";
          const isPrimaryOwner = member.id === "USER-001";
          return (
            <div
              key={member.id}
              className="border border-stone-200 rounded-2xl p-4 bg-stone-50/40 hover:bg-white transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-stone-900 uppercase tracking-wide">
                    {member.name}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                      ROLE_BADGE_STYLE[member.role] || ROLE_BADGE_STYLE.Staff
                    }`}
                  >
                    {member.customRoleTitle || member.role}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      isMemberActive
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}
                  >
                    {isMemberActive ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <XCircle className="w-3 h-3" />
                    )}
                    {isMemberActive ? "Active" : "Inactive"}
                  </span>
                  {member.pin && (
                    <span className="text-[10px] font-mono text-stone-400">
                      PIN: {"•".repeat(member.pin.length)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-500 truncate">
                  Access: {formatAccessSummary(member)}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {!isPrimaryOwner && (
                  <button
                    type="button"
                    onClick={() => toggleStatus(member)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      isMemberActive
                        ? "bg-white hover:bg-stone-100 text-stone-700 border-stone-200"
                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    {isMemberActive ? "Deactivate" : "Activate"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openEditModal(member)}
                  className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-[#C67C4E] border border-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Role</span>
                </button>
                {!isPrimaryOwner && (
                  <button
                    type="button"
                    onClick={() => deleteMember(member)}
                    title="Delete staff account"
                    className="p-2 rounded-xl text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Staff & Assign Role Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h4 className="text-base font-bold text-stone-900">
                  {editingStaff ? "Edit Staff & Permissions" : "Add Staff & Assign Role"}
                </h4>
                <p className="text-xs text-stone-500">
                  Set login PIN, role preset, and exact permissions
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStaff} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                    Staff Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rahul"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50/50 text-xs font-semibold focus:outline-none focus:border-[#C67C4E]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                    PIN (4–6 Digits) *
                  </label>
                  <input
                    type="password"
                    required
                    maxLength={6}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                    placeholder="••••"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50/50 text-xs font-mono focus:outline-none focus:border-[#C67C4E]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                    Role Preset
                  </label>
                  <select
                    value={role}
                    onChange={(e) => handleRolePresetChange(e.target.value as UserRole)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-white text-xs font-semibold focus:outline-none focus:border-[#C67C4E]"
                  >
                    <option value="Owner">Owner</option>
                    <option value="Manager">Manager</option>
                    <option value="Cashier">Cashier</option>
                    <option value="Staff">Kitchen / Staff</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                    Custom Role Title
                  </label>
                  <input
                    type="text"
                    value={customRoleTitle}
                    onChange={(e) => setCustomRoleTitle(e.target.value)}
                    placeholder="e.g. Cafe Manager"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50/50 text-xs focus:outline-none focus:border-[#C67C4E]"
                  />
                </div>
              </div>

              {/* Two-column Permission Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                <div className="border border-stone-200 rounded-2xl p-3.5 space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Page Access
                  </div>
                  {ALL_PAGE_ACCESS_KEYS.map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between text-xs text-stone-700 cursor-pointer py-0.5"
                    >
                      <span>{item.label}</span>
                      <input
                        type="checkbox"
                        checked={pageAccess.includes(item.key)}
                        onChange={() => togglePageAccess(item.key)}
                        className="w-4 h-4 accent-[#C67C4E] cursor-pointer"
                      />
                    </label>
                  ))}
                </div>

                <div className="border border-stone-200 rounded-2xl p-3.5 space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Action Permissions
                  </div>
                  {ALL_ACTION_PERMISSION_KEYS.map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between text-xs text-stone-700 cursor-pointer py-0.5"
                    >
                      <span>{item.label}</span>
                      <input
                        type="checkbox"
                        checked={actionPermissions.includes(item.key)}
                        onChange={() => toggleActionPerm(item.key)}
                        className="w-4 h-4 accent-[#C67C4E] cursor-pointer"
                      />
                    </label>
                  ))}
                  <div className="pt-2 mt-2 border-t border-stone-100">
                    <label className="flex items-center justify-between text-xs font-bold text-stone-900 cursor-pointer">
                      <span>Account Active</span>
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(e) => setIsActive(e.target.checked)}
                        className="w-4 h-4 accent-emerald-600 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#C67C4E] hover:bg-[#b06a3e] text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  {editingStaff ? "Save Changes" : "Create Staff Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
