export const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || "https://localhost:7160/api";

export const ROUTES = {
  HOME: "/",
  DEPARTMENTS: "/departments",
  DEPARTMENT_DOCTORS: "/departments/:id/doctors",
  DOCTORS: "/doctors",
  LOGIN: "/login",
  REGISTER: "/register",
  CONFIRM_EMAIL: "/confirm-email",
  DOCTOR_DETAILS: "/doctors/:id",
  MY_APPOINTMENTS: "/my-appointments",
  MY_PROFILE: "/my-profile",
  MY_VISITS: "/my-visits",
  MY_PRESCRIPTIONS: "/my-prescriptions",
  PRESCRIPTION_DETAILS: "/my-prescriptions/:id",
  DOCTOR_WORKSPACE: "/doctor",
  ADMIN_WORKSPACE: "/admin/departments",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
};
