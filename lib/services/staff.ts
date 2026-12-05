import { apiFetch } from "@/lib/api";

export const STAFF_DESIGNATIONS = [
  "Chairman",
  "Principal",
  "Vice Principal",
  "Academic Coordinator",
  "Office Staff",
  "Home Teacher  - Grade 1",
  "Home Teacher  - Grade 2",
  "Home Teacher  - Grade 3",
  "Home Teacher  - Grade 4",
  "Home Teacher  - Mont 1",
  "Home Teacher  - Mont 2",
  "Home Teacher  - Mont 3",
  "Home Teacher  - Mont 4",
  "Montessori Teacher",
  "Computer Teacher",
  "Language Teacher",
  "Assistant Teacher",
  "Office Staff & Teacher",
  "Pre-School Teacher",
  "English Teacher",
  "New Teacher",
  "On Call Teacher",
  "Driver",
  "Housekeeping"
] as const;

export type StaffDesignation = (typeof STAFF_DESIGNATIONS)[number];

export interface StaffInput {
  employeeCode: string;
  name: string;
  phone: string;
  email: string;
  designation?: string | null;
  joiningDate: string; // ISO date-time string, e.g. "2026-07-01T00:00:00Z"
  basicSalary?: number;
  status ?: "ACTIVE" | "INACTIVE";
}

export interface StaffSalarySlipItem {
  id: string;
  slipNumber: string;
  salaryMonth: string;
  totalEarnings: number;
  advanceSalary?: number;
  totalDeductions: number;
  netSalary: number;
  paymentMethod: string;
  paymentDate: string;
  createdAt: string;
  remarks?: string | null;
  expenseNumber?: string | null;
}

export interface Staff {
  id: string;
  employeeCode: string;
  name: string;
  designation?: string | null;
  phone: string;
  email: string;
  joiningDate: string;
  basicSalary?: number | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt?: string;
  updatedAt?: string;
  user?: {
    id: string;
    username: string;
    email: string;
    isActive: boolean;
    roleId: string;
    roleName: string;
  } | null;
  totalDisbursed?: number;
  salarySlipsCount?: number;
  salarySlips?: StaffSalarySlipItem[];
}

export interface StaffListItem {
  id: string;
  employeeCode: string;
  name: string;
  designation?: string | null;
  phone: string;
  email: string;
  joiningDate: string;
  basicSalary?: number | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt?: string;
  updatedAt?: string;
}

export interface StaffLookupItem {
  id: string;
  employeeCode: string;
  name: string;
  status: "ACTIVE" | "INACTIVE";
  basicSalary?: number | null;
}

export interface StaffPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

type ApiSuccess<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

export interface StaffListResponse {
  success: boolean;
  message?: string;
  data: {
    items: StaffListItem[];
    pagination: StaffPagination;
  };
}


export interface GetStaffParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  designation?: string;
  sortBy?: string;
  order?: "asc" | "desc";
}

// POST /api/staff and PUT /api/staff/:id only return { success, message } —
// no `data` payload is echoed back.
export interface StaffMutationResponse {
  success: boolean;
  message: string;
}

const DEFAULT_PAGINATION: StaffPagination = { page: 1, limit: 10, total: 0, totalPages: 1 };

// ── Get All Staff ──
// Server-side pagination, search, status filter, and sort.
export async function getStaff(params: GetStaffParams = {}): Promise<StaffListResponse> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);
  if (params.status) query.set("status", params.status);
  if (params.designation) query.set("designation", params.designation);
  if (params.sortBy) query.set("sortBy", params.sortBy);
  if (params.order) query.set("order", params.order);

  const qs = query.toString();
  const payload = (await apiFetch(`/api/staff${qs ? `?${qs}` : ""}`)) as ApiSuccess<{
    items: StaffListItem[];
    pagination: StaffPagination;
  }>;

  return {
    success: payload.success,
    message: payload.message,
    data: {
      items: payload.data?.items ?? [],
      pagination: payload.data?.pagination ?? DEFAULT_PAGINATION,
    },
  };
}

// ── Get Staff Names (Lightweight unpaginated lookup) ──
export async function getStaffNames(params?: { status?: "ACTIVE" | "INACTIVE" }): Promise<StaffLookupItem[]> {
  const query = params?.status ? `?status=${encodeURIComponent(params.status)}` : "";
  const payload = (await apiFetch(`/api/staff/names${query}`)) as ApiSuccess<StaffLookupItem[]>;
  return payload.data ?? [];
}

// ── Get Staff By Id ──
export async function getStaffById(id: string): Promise<Staff | null> {
  const payload = (await apiFetch(`/api/staff/${id}`)) as ApiSuccess<Staff>;
  return payload.data ?? null;
}

// ── Create Staff ──
export async function createStaff(input: StaffInput): Promise<StaffMutationResponse> {
  return apiFetch("/api/staff", {
    method: "POST",
    body: JSON.stringify(input),
  }) as Promise<StaffMutationResponse>;
}

// ── Update Staff ──
export async function updateStaff(id: string, input: StaffInput): Promise<StaffMutationResponse> {
  return apiFetch(`/api/staff/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  }) as Promise<StaffMutationResponse>;
}

// ── Delete Staff ──
export async function deleteStaff(id: string): Promise<StaffMutationResponse> {
  return apiFetch(`/api/staff/${id}`, {
    method: "DELETE",
  }) as Promise<StaffMutationResponse>;
}