import { compare, hash } from "bcryptjs"

const SALT_ROUNDS = 12

// Fixed valid bcrypt hash (cost 12). Verifying against it takes the same time
// as verifying a real password hash, so unknown emails cannot be distinguished
// from known ones by timing. It never matches a real password.
const DUMMY_HASH =
  "$2b$12$eUwNb4s22Kji568NuUhv/eMnysUbhPCVsSnZlwLMwbcVmYnrxs3by"

export async function hashPassword(password: string): Promise<string> {
  return hash(password, SALT_ROUNDS)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return compare(password, hash)
}

export async function verifyAgainstDummy(password: string): Promise<boolean> {
  return compare(password, DUMMY_HASH)
}
