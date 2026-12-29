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
  icon: "dashboard" | "calendar" | "queue" | "availability";
}

export const ROLE_LABELS: Record<Role, string> = {
  PATIENT: "Patient",
  RECEPTIONIST: "Receptionist",
  DOCTOR: "Doctor",
  LAB_STAFF: "Lab Staff",
};

export const ROLE_PORTAL_SUBTITLE: Record<Role, string> = {
  PATIENT: "Patient Portal",
  RECEPTIONIST: "Front Desk",
  DOCTOR: "Clinician Portal",
  LAB_STAFF: "Lab Workbench",
};

export const ROLE_SECTION_LABEL: Record<Role, string> = {
  PATIENT: "MY HEALTH",
  RECEPTIONIST: "RECEPTION DESK",
  DOCTOR: "CLINICAL PRACTICE",
  LAB_STAFF: "DIAGNOSTICS",
};

export const ROLE_HOME_ROUTE: Record<Role, string> = {
  PATIENT: "/dashboard/patient",
  RECEPTIONIST: "/dashboard/receptionist",
  DOCTOR: "/dashboard/doctor",
  LAB_STAFF: "/dashboard/lab",
};

export const ROLE_NAV_ITEMS: Record<Role, NavItem[]> = {
  PATIENT: [
    { label: "Home", href: "/dashboard/patient", icon: "dashboard" },
    {
      label: "Book Appointment",
      href: "/dashboard/patient?tab=book",
      icon: "calendar",
    },
    { label: "Live Queue", href: "/dashboard/patient?tab=queue", icon: "queue" },
  ],
  RECEPTIONIST: [
    { label: "Overview", href: "/dashboard/receptionist", icon: "dashboard" },
    {
      label: "Appointments & Check-In",
      href: "/dashboard/receptionist?tab=appointments",
      icon: "calendar",
    },
    {
      label: "Live Queue",
      href: "/dashboard/receptionist?tab=queue",
      icon: "queue",
    },
    {
      label: "Doctor Availability",
      href: "/dashboard/receptionist?tab=availability",
      icon: "availability",
    },
  ],
  DOCTOR: [
    { label: "Overview", href: "/dashboard/doctor", icon: "dashboard" },
    { label: "My Queue", href: "/dashboard/doctor?tab=queue", icon: "queue" },
    {
      label: "Today's Schedule",
      href: "/dashboard/doctor?tab=schedule",
      icon: "calendar",
    },
  ],
  LAB_STAFF: [
    { label: "Lab Work Queue", href: "/dashboard/lab", icon: "queue" },
    { label: "Test Catalog", href: "/dashboard/lab?tab=catalog", icon: "availability" },
  ],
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
  {
    role: "LAB_STAFF",
    label: "Lab Staff Demo",
    email: "lab.demo@medinexus.local",
    password: "Demo@1234",
  },
];
