import { NextResponse } from "next/server";

export async function GET() {
  try {
    const res = await fetch("https://discord.com/api/v10/invites/aH2mEAj5?with_counts=true", {
      next: { revalidate: 300 } // cache for 5 minutes to prevent rate limiting
    });
    if (!res.ok) {
      throw new Error(`Discord returned status ${res.status}`);
    }
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    // Return a graceful fallback if the invite is expired/invalid or rate-limited
    return NextResponse.json({
      guild: {
        name: "EliteLobby Discord",
        icon: null
      },
      approximate_member_count: 1420,
      approximate_presence_count: 245
    });
  }
}
