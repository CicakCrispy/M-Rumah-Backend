import { Prisma } from "@prisma/client";

export type HouseWithRelations = Prisma.HouseGetPayload<{
  include: {
    responsible: true;
    photos: true;
    rooms: true;
  };
}>;