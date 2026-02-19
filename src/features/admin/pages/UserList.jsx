import React, { useEffect, useMemo, useState } from "react";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Users as UsersIcon,
    Search,
    Filter,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY;
const headersAuth = { "X-ADMIN-AUTH": ADMIN_KEY };

/* --------- UI helpers --------- */

const statusPill = (status) => {
    const base =
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium border";
    if (status === "Active") {
        return (
            <span
                className={`${base} bg-emerald-50 text-emerald-700 border-emerald-200`}
            >
                Active
            </span>
        );
    }
    if (status === "Suspended") {
        return (
            <span
                className={`${base} bg-rose-50 text-rose-700 border-rose-200`}
            >
                Suspended
            </span>
        );
    }
    return (
        <span
            className={`${base} bg-slate-50 text-slate-600 border-slate-200`}
        >
            {status}
        </span>
    );
};

const rolePill = (role) => {
    const base =
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium border";
    if (role === "Creator") {
        return (
            <span
                className={`${base} bg-sky-50 text-sky-700 border-sky-200`}
            >
                Creator
            </span>
        );
    }
    return (
        <span
            className={`${base} bg-slate-50 text-slate-600 border-slate-200`}
        >
            {role}
        </span>
    );
};

/* --------- Modal: Add / Edit User --------- */

function UserFormModal({ open, onClose, initial, onSubmit, saving }) {
    const isEdit = Boolean(initial?.id);
    const [name, setName] = useState(initial?.name || "");
    const [email, setEmail] = useState(initial?.email || "");
    const [isActive, setIsActive] = useState(
        initial?.is_active === 0 ? false : true
    );
    const [password, setPassword] = useState("");

    useEffect(() => {
        if (open) {
            setName(initial?.name || "");
            setEmail(initial?.email || "");
            setIsActive(initial?.is_active === 0 ? false : true);
            setPassword("");
        }
    }, [open, initial]);

    if (!open) return null;

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!name.trim() || !email.trim()) {
            toast.error("Name & email are required");
            return;
        }

        const payload = {
            id: initial?.id,
            name: name.trim(),
            email: email.trim(),
            is_active: isActive ? 1 : 0,
        };

        if (isEdit) {
            // optional password reset
            if (password.trim()) {
                payload.new_password = password.trim();
            }
        } else {
            if (!password.trim()) {
                toast.error("Password is required for new user");
                return;
            }
            payload.password = password.trim();
        }

        onSubmit(payload);
    };

    return (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/40 backdrop-blur-sm">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md rounded-2xl bg-white text-slate-900 border border-slate-200 overflow-hidden shadow-2xl"
            >
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-900">
                        <UsersIcon className="w-5 h-5 text-sky-500" />
                        {isEdit ? "Edit User" : "Add New User"}
                    </h3>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50 h-8 px-3 text-xs"
                    >
                        Close
                    </Button>
                </div>

                <div className="px-5 py-5 space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                            Name *
                        </label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Full name"
                            className="bg-white border-slate-300 text-sm text-slate-900"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                            Email *
                        </label>
                        <Input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="user@example.com"
                            className="bg-white border-slate-300 text-sm text-slate-900"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                            {isEdit ? "New Password (optional)" : "Password *"}
                        </label>
                        <Input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={isEdit ? "Leave blank to keep same" : "Set initial password"}
                            className="bg-white border-slate-300 text-sm text-slate-900"
                        />
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                        <input
                            type="checkbox"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                        />
                        <span>Active</span>
                    </label>
                </div>

                <div className="px-5 py-4 border-t border-slate-200 flex items-center justify-end gap-2 bg-slate-50">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50 h-8 px-3 text-xs"
                    >
                        Cancel
                    </Button>
                    <Button type="submit" disabled={saving} className="h-8 px-3 text-xs">
                        {saving
                            ? "Saving…"
                            : isEdit
                                ? "Save Changes"
                                : "Create User"}
                    </Button>
                </div>
            </form>
        </div>
    );
}

/* --------- Page: UserList --------- */

const UserList = () => {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");     // all | User | Creator
    const [statusFilter, setStatusFilter] = useState("all"); // all | Active | Suspended
    const [sortField, setSortField] = useState("id-asc");    // id-asc | name-asc
    const [page, setPage] = useState(1);
    const pageSize = 10;

    const [openForm, setOpenForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);

    const totalUsers = rows.length;
    const activeCount = rows.filter(
        (u) => Number(u.is_active ?? 1) === 1
    ).length;
    const creatorCount = rows.filter(
        (u) => (u.role || "").toLowerCase() === "creator"
    ).length;

    const load = async () => {
        setLoading(true);
        try {
            const url = new URL(`${API_BASE}/index.php`);
            url.searchParams.set("q", "admin.users.list");

            const res = await fetch(url.toString(), { headers: headersAuth });
            let data = null;
            try {
                data = await res.json();
            } catch { }

            if (res.ok && data?.success) {
                setRows(Array.isArray(data.users) ? data.users : []);
            } else {
                toast.error(data?.message || "Failed to load users");
            }
        } catch {
            toast.error("Network error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();

        // status/role labels derive from DB fields
        let arr = rows.map((u) => {
            const statusLabel =
                Number(u.is_active ?? 1) === 1 ? "Active" : "Suspended";
            const roleLabel = u.role || "User";
            return { ...u, statusLabel, roleLabel };
        });

        if (term) {
            arr = arr.filter((u) =>
                `${u.name} ${u.email} ${u.roleLabel} ${u.statusLabel}`
                    .toLowerCase()
                    .includes(term)
            );
        }

        if (roleFilter !== "all") {
            arr = arr.filter((u) => u.roleLabel === roleFilter);
        }

        if (statusFilter !== "all") {
            arr = arr.filter((u) => u.statusLabel === statusFilter);
        }

        if (sortField === "name-asc") {
            arr.sort((a, b) =>
                String(a.name || "").localeCompare(String(b.name || ""))
            );
        } else {
            // id-asc by default
            arr.sort((a, b) => Number(a.id) - Number(b.id));
        }

        return arr;
    }, [rows, search, roleFilter, statusFilter, sortField]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const pageSafe = Math.min(page, totalPages);
    const startIdx = (pageSafe - 1) * pageSize;
    const paged = filtered.slice(startIdx, startIdx + pageSize);

    useEffect(() => {
        setPage(1);
    }, [search, roleFilter, statusFilter, sortField]);

    const handleSubmit = async (payload) => {
        setSaving(true);
        try {
            const route = payload.id
                ? "admin.user.update"
                : "admin.user.create";

            const res = await fetch(
                `${API_BASE}/index.php?q=${route}`,
                {
                    method: "POST",
                    headers: {
                        ...headersAuth,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            let data = null;
            try {
                data = await res.json();
            } catch { }

            if (res.ok && data?.success) {
                toast.success(
                    payload.id ? "User updated" : "User created"
                );
                setOpenForm(false);
                setEditing(null);
                await load();
            } else {
                toast.error(data?.message || "Save failed");
            }
        } catch {
            toast.error("Network error");
        } finally {
            setSaving(false);
        }
    };

    const onDelete = async (id) => {
        if (!window.confirm("Delete this user permanently?")) return;

        try {
            const res = await fetch(
                `${API_BASE}/index.php?q=admin.user.delete`,
                {
                    method: "POST",
                    headers: {
                        ...headersAuth,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ id }),
                }
            );

            let data = null;
            try {
                data = await res.json();
            } catch { }

            if (res.ok && data?.success) {
                toast.success("User deleted");
                setRows((prev) =>
                    prev.filter((u) => Number(u.id) !== Number(id))
                );
            } else {
                toast.error(data?.message || "Delete failed");
            }
        } catch {
            toast.error("Network error");
        }
    };

    return (
        <>
            <Card className="shadow-sm border border-slate-200 bg-white text-slate-900">
                {/* Header */}
                <CardHeader className="border-b border-slate-200 pb-4 bg-gradient-to-r from-slate-50 via-white to-slate-50">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-2 text-xs text-sky-700 mb-1">
                                <span className="inline-flex h-5 items-center rounded-full bg-sky-50 px-2 border border-sky-200">
                                    <UsersIcon className="w-3.5 h-3.5 mr-1" />
                                    User Master
                                </span>
                            </div>
                            <CardTitle className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
                                User List
                            </CardTitle>
                            <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                                View all app users, filter by role / status, and
                                inspect basic details from a single place.
                            </p>

                            <div className="flex flex-wrap gap-2 mt-2 text-[11px] text-slate-600">
                                <span className="rounded-full bg-slate-50 border border-slate-200 px-2 py-0.5">
                                    Total users:{" "}
                                    <span className="font-semibold text-slate-900">
                                        {totalUsers}
                                    </span>
                                </span>
                                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5">
                                    Active:{" "}
                                    <span className="font-semibold text-emerald-700">
                                        {activeCount}
                                    </span>
                                </span>
                                <span className="rounded-full bg-sky-50 border border-sky-200 px-2 py-0.5">
                                    Creators:{" "}
                                    <span className="font-semibold text-sky-700">
                                        {creatorCount}
                                    </span>
                                </span>
                            </div>
                        </div>

                        {/* Search + filters + actions */}
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
                            {/* search */}
                            <div className="relative w-full sm:w-60">
                                <Search className="h-4 w-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by name, email…"
                                    className="pl-8 bg-white border-slate-300 text-sm text-slate-900"
                                />
                            </div>

                            {/* filters */}
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                                <Filter className="w-3.5 h-3.5 hidden sm:block" />
                                <select
                                    value={roleFilter}
                                    onChange={(e) =>
                                        setRoleFilter(e.target.value)
                                    }
                                    className="h-8 rounded-md bg-white border border-slate-300 px-2 text-[11px] text-slate-700"
                                >
                                    <option value="all">Role: All</option>
                                    <option value="User">Role: User</option>
                                    <option value="Creator">Role: Creator</option>
                                </select>
                                <select
                                    value={statusFilter}
                                    onChange={(e) =>
                                        setStatusFilter(e.target.value)
                                    }
                                    className="h-8 rounded-md bg-white border border-slate-300 px-2 text-[11px] text-slate-700"
                                >
                                    <option value="all">Status: All</option>
                                    <option value="Active">Status: Active</option>
                                    <option value="Suspended">
                                        Status: Suspended
                                    </option>
                                </select>
                                <select
                                    value={sortField}
                                    onChange={(e) =>
                                        setSortField(e.target.value)
                                    }
                                    className="h-8 rounded-md bg-white border border-slate-300 px-2 text-[11px] text-slate-700"
                                >
                                    <option value="id-asc">
                                        Sort: ID (ascending)
                                    </option>
                                    <option value="name-asc">
                                        Sort: Name (A–Z)
                                    </option>
                                </select>
                            </div>

                            {/* actions */}
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={load}
                                    disabled={loading}
                                    className="h-8 px-3 text-[11px] bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                                >
                                    <RefreshCw
                                        className={`w-3.5 h-3.5 mr-1 ${loading ? "animate-spin" : ""
                                            }`}
                                    />
                                    Refresh
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => {
                                        setEditing(null);
                                        setOpenForm(true);
                                    }}
                                    className="h-8 px-3 text-[11px]"
                                >
                                    + Add User
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardHeader>

                {/* Content */}
                <CardContent className="pt-4">
                    <div className="overflow-auto rounded-xl border border-slate-200 bg-white">
                        <table className="min-w-[720px] w-full text-xs sm:text-sm">
                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="text-left px-3 py-2.5 font-medium">
                                        ID
                                    </th>
                                    <th className="text-left px-3 py-2.5 font-medium">
                                        Name
                                    </th>
                                    <th className="text-left px-3 py-2.5 font-medium">
                                        Email
                                    </th>
                                    <th className="text-left px-3 py-2.5 font-medium">
                                        Role
                                    </th>
                                    <th className="text-left px-3 py-2.5 font-medium">
                                        Status
                                    </th>
                                    <th className="text-right px-3 py-2.5 font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-3 py-6 text-center text-slate-500"
                                        >
                                            Loading users…
                                        </td>
                                    </tr>
                                ) : paged.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-3 py-6 text-center text-slate-500"
                                        >
                                            No users found for current filters.
                                        </td>
                                    </tr>
                                ) : (
                                    paged.map((u) => (
                                        <tr
                                            key={u.id}
                                            className="border-t border-slate-100 hover:bg-slate-50"
                                        >
                                            <td className="px-3 py-2.5 text-slate-500">
                                                {u.id}
                                            </td>
                                            <td className="px-3 py-2.5">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[11px] font-semibold text-slate-700">
                                                        {u.name
                                                            ?.trim()
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="font-medium text-slate-900 truncate">
                                                            {u.name}
                                                        </div>
                                                        <div className="text-[11px] text-slate-500 truncate">
                                                            ID: {u.id}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-3 py-2.5 text-slate-700">
                                                <span className="truncate block max-w-[220px]">
                                                    {u.email}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2.5">
                                                {rolePill(u.roleLabel || "User")}
                                            </td>
                                            <td className="px-3 py-2.5">
                                                {statusPill(u.statusLabel)}
                                            </td>
                                            <td className="px-3 py-2.5 text-right">
                                                <div className="inline-flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-7 px-3 text-[11px] bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                                                        onClick={() => {
                                                            setEditing(u);
                                                            setOpenForm(true);
                                                        }}
                                                    >
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-7 px-3 text-[11px] bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
                                                        onClick={() =>
                                                            onDelete(u.id)
                                                        }
                                                    >
                                                        Delete
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* pagination */}
                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] text-slate-600">
                        <div>
                            Showing{" "}
                            <span className="font-semibold text-slate-900">
                                {filtered.length === 0 ? 0 : startIdx + 1}
                            </span>{" "}
                            to{" "}
                            <span className="font-semibold text-slate-900">
                                {startIdx + paged.length}
                            </span>{" "}
                            of{" "}
                            <span className="font-semibold text-slate-900">
                                {filtered.length}
                            </span>{" "}
                            users
                        </div>
                        <div className="flex items-center gap-2 justify-end">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={pageSafe <= 1}
                                onClick={() =>
                                    setPage((p) => Math.max(1, p - 1))
                                }
                                className="h-7 px-2 bg-white border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft className="w-3.5 h-3.5 mr-0.5" />
                                Prev
                            </Button>
                            <span>
                                Page{" "}
                                <span className="font-semibold text-slate-900">
                                    {pageSafe}
                                </span>{" "}
                                of{" "}
                                <span className="font-semibold text-slate-900">
                                    {totalPages}
                                </span>
                            </span>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={pageSafe >= totalPages}
                                onClick={() =>
                                    setPage((p) =>
                                        Math.min(totalPages, p + 1)
                                    )
                                }
                                className="h-7 px-2 bg-white border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Next
                                <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Modal: Add / Edit */}
            <UserFormModal
                open={openForm}
                onClose={() => {
                    setOpenForm(false);
                    setEditing(null);
                }}
                initial={editing}
                onSubmit={handleSubmit}
                saving={saving}
            />
        </>
    );
};

export default UserList;
