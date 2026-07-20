/**
 * Client-side auth helpers.
 * No sensitive data is persisted client-side.
 * All auth state lives in httpOnly cookies managed by the server.
 */

export async function logout(): Promise<void> {
  try {
    await fetch("/api/auth", { method: "DELETE" });
  } finally {
    window.location.href = "/auth/login";
  }
}

export async function getCurrentUser(): Promise<{
  id: string;
  email: string;
  name: string;
  role: string;
  avatarUrl: string | null;
  status: string;
  emailVerified: boolean;
  createdAt: string;
} | null> {
  try {
    const res = await fetch("/api/auth");
    const data = await res.json();
    if (data.success && data.data?.user) {
      return data.data.user;
    }
    return null;
  } catch {
    return null;
  }
}
