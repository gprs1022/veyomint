import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ConflictError } from "@/lib/http";
import type { UpdateAccountProfileInput } from "@/modules/account/profile.schema";

export async function updateAccountProfile(userId: string, input: UpdateAccountProfileInput) {
  try {
    return await prisma.user.update({
      where: { id: userId },
      data: {
        name: input.name,
        phone: input.phone ? input.phone : null,
        username: input.username ? input.username : null,
        avatarUrl: input.avatarUrl ? input.avatarUrl : null,
        bio: input.bio ? input.bio : null,
        country: input.country ? input.country : null,
        companyName: input.companyName ? input.companyName : null,
        ...(input.socialLinksJson !== undefined
          ? { socialLinksJson: input.socialLinksJson }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        username: true,
        avatarUrl: true,
        bio: true,
        country: true,
        companyName: true,
        socialLinksJson: true,
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ConflictError("That username is already taken.");
    }
    throw err;
  }
}