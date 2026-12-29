export type Role = "PATIENT" | "RECEPTIONIST" | "DOCTOR" | "LAB_STAFF";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  doctorProfile?: {
    id: string;
    specialty: string;
    branchName: string;
    slotMinutes: number;
  } | null;
}

export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export const ROLE_LABELS: Record<Role, string> = {
  PATIENT: "Patient",
  RECEPTIONIST: "Receptionist",
  DOCTOR: "Doctor",
  LAB_STAFF: "Lab Staff",
};

export const ROLE_HOME_ROUTE: Record<Role, string> = {
  PATIENT: "/dashboard/patient",
  RECEPTIONIST: "/dashboard/receptionist",
  DOCTOR: "/dashboard/doctor",
  LAB_STAFF: "/dashboard/patient",
};

export const ROLE_NAV_ITEMS: Record<Role, NavItem[]> = {
  PATIENT: [
    { label: "Overview", href: "/dashboard/patient" },
    { label: "Book Appointment", href: "/dashboard/patient?tab=book" },
    { label: "Live Queue", href: "/dashboard/patient?tab=queue" },
  ],
  RECEPTIONIST: [
    { label: "Today's Desk", href: "/dashboard/receptionist" },
    { label: "Book for Patient", href: "/dashboard/receptionist?tab=book" },
    { label: "Doctor Availability", href: "/dashboard/receptionist?tab=availability" },
  ],
  DOCTOR: [
    { label: "My Queue", href: "/dashboard/doctor" },
    { label: "Today's Schedule", href: "/dashboard/doctor?tab=schedule" },
  ],
  LAB_STAFF: [{ label: "Lab Queue", href: "/dashboard/patient" }],
};

export const DEMO_ACCOUNTS: Array<{
  role: Role;
  label: string;
  email: string;
  password: string;
}> = [
  {
    role: "PATIENT",
    label: "Patient Demo",
    email: "patient.demo@medinexus.local",
    password: "Demo@1234",
  },
  {
    role: "RECEPTIONIST",
    label: "Receptionist Demo",
    email: "receptionist.demo@medinexus.local",
    password: "Demo@1234",
  },
  {
    role: "DOCTOR",
    label: "Doctor Demo (Cardiology)",
    email: "doctor.cardiology@medinexus.local",
    password: "Demo@1234",
  },
];
