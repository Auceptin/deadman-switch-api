import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { TokenPayload } from "../types";

const JWT_SECRET = process.env.JWT_SECRET!;
const SALT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  return hashedPassword;
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  const isValid = await bcrypt.compare(password, hashedPassword);
  return isValid;
}

export function generateToken(userId: string): string {
  const payload: TokenPayload = { userId };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
  return token;
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as TokenPayload;
    return payload;
  } catch (error) {
    return null;
  }
}
