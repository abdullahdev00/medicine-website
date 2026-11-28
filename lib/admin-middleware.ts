import { cookies } from "next/headers";
import { AdminService } from "@/lib/services";

export async function verifyAdmin() {
  try {
    const cookieStore = await cookies();
    const adminId = cookieStore.get("admin-id")?.value;
    const adminEmail = cookieStore.get("admin-email")?.value;

    if (!adminId || !adminEmail) {
      console.error("Admin verification failed: Missing cookies", { adminId: !!adminId, adminEmail: !!adminEmail });
      throw new Error("Unauthorized");
    }

    const admin = await AdminService.getById(adminId);

    if (!admin) {
      console.error("Admin verification failed: Admin not found", { adminId });
      throw new Error("Unauthorized");
    }

    if (admin.email !== adminEmail) {
      console.error("Admin verification failed: Email mismatch");
      throw new Error("Unauthorized");
    }

    if (!admin.is_active) {
      console.error("Admin verification failed: Admin not active");
      throw new Error("Unauthorized");
    }

    return admin;
  } catch (error: any) {
    console.error("Admin verification error:", error.message || error);
    throw new Error("Unauthorized");
  }
}
