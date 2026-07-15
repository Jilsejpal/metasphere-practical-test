"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function loginAction(prevState: any, formData: FormData) {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;
  const callbackUrl = formData.get("callbackUrl") as string || "/products";

  if (!username || !password) {
    return { error: "Username and password are required" };
  }

  try {
    const res = await fetch("https://dummyjson.com/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        password,
        expiresInMins: 120,
      }),
    });

    const data = await res.json();

    const token = data.accessToken || data.token;

    if (!res.ok || data.message === "Invalid credentials" || !token) {
      return { error: data.message || "Invalid username or password" };
    }

    const cookieStore = await cookies();

    cookieStore.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 120,
      path: "/",
      sameSite: "lax",
    });

    cookieStore.set("user_info", JSON.stringify({
      username: data.username,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      image: data.image,
    }), {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 120,
      path: "/",
      sameSite: "lax",
    });

  } catch (error: any) {
    console.error("Login action error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }

  redirect(callbackUrl);
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("auth_token");
  cookieStore.delete("user_info");
  redirect("/login");
}
