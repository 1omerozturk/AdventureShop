export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// Backend'deki AuthResult ile birebir (camelCase)
export interface AuthResponse {
  succeeded: boolean;
  token: string | null;
  expiresAtUtc: string | null;
  errors: string[];
}

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  roles: string[];
  exp: number;
}

export interface MeResponse {
  name: string;
  roles: string[];
}
