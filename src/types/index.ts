export interface RegisterBody {
  email: string;
  password: string;
  name: string;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface UserResponse {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  message: string;
  user: UserResponse;
  token: string;
}

export interface ErrorResponse {
  error: string;
  message: string;
}

export interface TokenPayload {
  userId: string;
}

declare module "fastify" {
  interface FastifyRequest {
    userId?: string;
  }
}

export interface SwitchBase {
  name: string;
  description?: string | null;
  intervalDays: number;
}

export interface SwitchBody extends SwitchBase {}

export interface SwitchResponse extends SwitchBase {
  id: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastCheckIn: Date;
}
export interface MessageBody {
  title: string;
  content: string;
}

export interface MessageResponse {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  switchId: string;
}

export interface SwitchStatusResponse {
  switchId: string;
  isExpired: boolean;
  lastCheckIn: Date;
  intervalDays: number;
  daysRemaining: number;
  expiresAt: Date;
}
export interface ExpiredSwitchResponse {
  id: string;
  name: string;
  description: string | null;
  intervalDays: number;
  isActive: boolean;
  lastCheckIn: Date;
  expiresAt: Date;
  daysOverdue: number;
  messages: MessageResponse[];
}
