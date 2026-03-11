export type EmployeeSubdivision = {
  id: string;
  name: string;
  type: "FIELD" | "BARN" | "WAREHOUSE" | "GREENHOUSE" | "OTHER";
  isActive?: boolean;
};

export type EmployeeResponse = {
  id: string;
  email: string;
  role: "EMPLOYEE";
  firstName: string;
  lastName: string;
  phoneNumber: string;
  birthDate: string;
  mustChangePassword: boolean;
  isActive: boolean;
  farmId: string | null;
  subdivisionId: string | null;
  createdAt: string;
  subdivision?: EmployeeSubdivision | null;
};

export type CreateEmployeeRequest = {
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  birthDate: string;
  subdivisionId: string;
  initialPassword: string;
};

export type UpdateEmployeeRequest = {
  id: string;
  isActive?: boolean;
  subdivisionId?: string;
};