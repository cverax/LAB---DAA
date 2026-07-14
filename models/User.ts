export type Role = "admin" | "usuario";

export interface User {
  id: string;
  nombre: string;
  email: string;
  password?: string;
  role: Role;
}
