import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import {
  extractBirthdayFromUserMetadata,
  fetchGoogleAccountBirthday,
} from "@/lib/birthday";
import { isCloudUserAllowed, isEmailAdmin } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function isSignupDisabledCallback(searchParams: URLSearchParams): boolean {
  const errorCode = (searchParams.get("error_code") ?? "").toLowerCase();
  const errorDesc = (searchParams.get("error_description") ?? "").toLowerCase();
  return (
    errorCode === "signup_disabled" ||
    errorDesc.includes("signups not allowed") ||
    errorDesc.includes("signup is disabled")
  );
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const rawNext = searchParams.get("next") ?? "/settings";
  let next = "/settings";
  if (rawNext.startsWith("/") && !rawNext.startsWith("//") && !rawNext.includes("\\")) {
    try {
      const candidate = new URL(rawNext, origin);
      if (candidate.origin === origin) {
        next = `${candidate.pathname}${candidate.search}${candidate.hash}`;
      }
    } catch {
      next = "/settings";
    }
  }

  let authErrorCode: "callback_failed" | "invite_only" | null = isSignupDisabledCallback(
    searchParams
  )
    ? "invite_only"
    : searchParams.get("error")
      ? "callback_failed"
      : null;

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    if (code) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        authErrorCode = "callback_failed";
      }
      const session = data?.session;
      const user = session?.user;
      if (!error && user && !isCloudUserAllowed(user.email)) {
        await supabase.auth.signOut().catch(() => {});
        authErrorCode = "invite_only";
      } else if (
        !error &&
        user?.email &&
        session?.provider_token &&
        isEmailAdmin(user.email, process.env.ADMIN_EMAILS)
      ) {
        try {
          const birthday = await fetchGoogleAccountBirthday(session.provider_token);
          if (birthday) {
            const existing = extractBirthdayFromUserMetadata(
              (user.user_metadata ?? undefined) as Record<string, unknown> | undefined
            );
            if (
              !existing ||
              existing.month !== birthday.month ||
              existing.day !== birthday.day
            ) {
              await supabase.auth.updateUser({
                data: {
                  birthday_month: birthday.month,
                  birthday_day: birthday.day,
                },
              });
            }
          }
        } catch {
          // Never block sign-in if People API is not enabled yet or unreachable
        }
      }
    } else if (tokenHash && type) {
      const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
      if (error) {
        authErrorCode = "callback_failed";
      } else if (data?.user && !isCloudUserAllowed(data.user.email)) {
        await supabase.auth.signOut().catch(() => {});
        authErrorCode = "invite_only";
      }
    }
  }

  const redirectUrl = new URL(`${origin}${next}`);
  if (authErrorCode) {
    redirectUrl.searchParams.set("auth_error", authErrorCode);
  }
  return NextResponse.redirect(redirectUrl.toString());
}
