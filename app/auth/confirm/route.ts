import type { EmailOtpType } from "@supabase/supabase-js";
import {
  type NextRequest,
  NextResponse,
} from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
) {
  const { searchParams } = new URL(
    request.url,
  );

  const tokenHash =
    searchParams.get("token_hash");

  const type =
    searchParams.get(
      "type",
    ) as EmailOtpType | null;

  const successUrl =
    request.nextUrl.clone();

  successUrl.pathname = "/";
  successUrl.search = "";
  successUrl.searchParams.set(
    "correo",
    "confirmado",
  );

  if (tokenHash && type) {
    const supabase =
      await createClient();

    const { error } =
      await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type,
      });

    if (!error) {
      return NextResponse.redirect(
        successUrl,
      );
    }

    console.error(
      "Error confirmando correo:",
      error.message,
    );
  }

  const errorUrl =
    request.nextUrl.clone();

  errorUrl.pathname = "/login";
  errorUrl.search = "";
  errorUrl.searchParams.set(
    "error",
    "confirmacion",
  );

  return NextResponse.redirect(
    errorUrl,
  );
}