import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import {
  extractBirthdayFromUserMetadata,
  fetchGoogleAccountBirthday,
} from "@/lib/birthday";
import { isEmailAdmin } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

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

  let authFailed = Boolean(searchParams.get("error"));
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    if (code) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        authFailed = true;
      }
      const session = data?.session;
      const user = session?.user;
      if (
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
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
      if (error) {
        authFailed = true;
      }
    }
  }

  const redirectUrl = new URL(`${origin}${next}`);
  if (authFailed) {
    redirectUrl.searchParams.set("auth_error", "callback_failed");
  }
  return NextResponse.redirect(redirectUrl.toString());
}
