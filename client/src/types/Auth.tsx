export interface Login {
  email: string;
  password: string;
}

export interface Register {
  id?: number;
  name: string;
  email: string;
  password: string;
  confirm: string;
  role: string;
}

export interface ForgotPassword {
  email: string;
}

export interface ResetPassword {
  password: string;
  confirmPassword: string;
}
