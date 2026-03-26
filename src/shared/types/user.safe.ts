import { Prisma } from "@prisma/client";

type UserFull = Prisma.UserGetPayload<{}>;

export type UserSafe = Omit<
  UserFull,
  "hashedPassword" | "refreshTokens"
>;