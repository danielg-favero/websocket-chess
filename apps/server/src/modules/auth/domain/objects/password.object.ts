import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

import { InvalidPasswordError } from "../errors/invalid-password";

const scryptAsync = promisify<string, string, number, Buffer>(scrypt);

const MIN_LENGTH = 8;
const MAX_LENGTH = 128;
const SALT_LENGTH = 16;
const KEY_LENGTH = 64;

export class Password {
  readonly hash: string;

  constructor(hash: string) {
    this.hash = hash;
  }

  static async create(value: string): Promise<Password> {
    if (value.length < MIN_LENGTH || value.length > MAX_LENGTH) {
      throw new InvalidPasswordError(MIN_LENGTH, MAX_LENGTH);
    }

    const salt = randomBytes(SALT_LENGTH).toString("hex");
    const key = await scryptAsync(value, salt, KEY_LENGTH);

    return new Password(`${salt}:${key.toString("hex")}`);
  }

  async matches(value: string): Promise<boolean> {
    const [salt, key] = this.hash.split(":");
    const derivedKey = await scryptAsync(value, salt, KEY_LENGTH);

    return timingSafeEqual(Buffer.from(key, "hex"), derivedKey);
  }
}
