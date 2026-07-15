import { cookies } from "next/headers";
import { logoutAction } from "@/app/actions/auth";
import { LogOut } from "lucide-react";

interface UserInfo {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
}

export default async function Navbar() {
  const cookieStore = await cookies();
  const userInfoCookie = cookieStore.get("user_info")?.value;
  const deletedIdsCookie = cookieStore.get("deleted_product_ids")?.value;

  let user: UserInfo | null = null;
  if (userInfoCookie) {
    try {
      user = JSON.parse(userInfoCookie);
    } catch (e) {
      user = null;
    }
  }

  let deletedCount = 0;
  if (deletedIdsCookie) {
    try {
      deletedCount = JSON.parse(deletedIdsCookie).length;
    } catch (e) {
      deletedCount = 0;
    }
  }

  return (
    <header className="top-0 z-40 w-full border-b border-stone-200 bg-white/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div>
            <span className="font-extrabold text-stone-900 tracking-tight block sm:inline text-base">
              Metasphere
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user && (
            <div className="flex items-center gap-3">
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-stone-800">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-[10px] text-stone-400 font-mono">
                  {user.email}
                </p>
              </div>
            </div>
          )}

          <form action={logoutAction}>
            <button
              type="submit"
              className="p-2 text-stone-500 border border-stone-250 rounded-xl cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
