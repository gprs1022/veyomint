import { CustomerRole, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { UnauthorizedError, ValidationError } from "@/lib/http";
import { createSession } from "@/lib/auth/session";
import type { RequestMeta } from "@/modules/auth/auth.service";
import { ensureSignupCapabilities } from "@/modules/account/capabilities.service";

interface GoogleTokenInfo {
  aud?: string;
  sub?: string;
  email?: string;
  email_verified?: string;
  name?: string;
}

export async function verifyGoogleIdToken(idToken: string, clientId: string) {
  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
  );
  if (!res.ok) {
    throw new UnauthorizedError("Google sign-in could not be verified.");
  }
  const data = (await res.json()) as GoogleTokenInfo;
  if (data.aud !== clientId || !data.sub || !data.email) {
    throw new UnauthorizedError("Google sign-in could not be verified.");
  }
  if (data.email_verified !== "true") {
    throw new ValidationError("Verify your Google email before signing in.");
  }
  return {
    sub: data.sub,
    email: data.email.toLowerCase(),
    name: data.name?.trim() || data.email.split("@")[0] || "User",
  };
}

export async function signInWithGoogle(params: {
  idToken: string;
  clientId: string;
  customerRole?: CustomerRole;
  meta?: RequestMeta;
}) {
  const profile = await verifyGoogleIdToken(params.idToken, params.clientId);

  const existingOAuth = await prisma.oAuthAccount.findUnique({
    where: {
      provider_providerAccountId: {
        provider: "google",
        providerAccountId: profile.sub,
      },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          customerRole: true,
          isActive: true,
          emailVerifiedAt: true,
        },
      },
    },
  });

  let user = existingOAuth?.user ?? null;

  if (!user) {
    if (!params.customerRole) {
      throw new ValidationError("Choose Buyer, Student, or Both for your first Google sign-up.");
    }
    const signupRole = params.customerRole;
    user = await prisma.$transaction(async (tx) => {
      const byEmail = await tx.user.findUnique({
        where: { email: profile.email },
        select: { id: true },
      });
      if (byEmail) {
        throw new ValidationError(
          "An account with this email already exists. Sign in with email and link Google from Profile.",
        );
      }

      const created = await tx.user.create({
        data: {
          name: profile.name,
          email: profile.email,
          role: UserRole.USER,
          customerRole: signupRole,
          emailVerifiedAt: new Date(),
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          customerRole: true,
          isActive: true,
          emailVerifiedAt: true,
        },
      });
      await ensureSignupCapabilities(tx, created.id, signupRole, []);

      await tx.oAuthAccount.create({
        data: {
          userId: created.id,
          provider: "google",
          providerAccountId: profile.sub,
        },
      });
      return created;
    });
  }

  if (!user.isActive) {
    throw new UnauthorizedError("This account has been deactivated.");
  }
  if (user.role !== UserRole.USER && user.role !== UserRole.SUPER_ADMIN) {
    throw new ValidationError(
      "Staff accounts must sign in with email and password until staff Google sign-in is enabled.",
    );
  }

  const session = await createSession(user.id, params.meta);
  return { user, ...session };
}