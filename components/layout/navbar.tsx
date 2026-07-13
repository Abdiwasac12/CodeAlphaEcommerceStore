import { getCurrentUser } from "@/lib/dal";
import { NavbarClient } from "./navbar-client";

export async function Navbar() {
  const user = await getCurrentUser();
  return (
    <NavbarClient
      user={
        user
          ? { name: user.name, email: user.email, role: user.role }
          : null
      }
    />
  );
}
