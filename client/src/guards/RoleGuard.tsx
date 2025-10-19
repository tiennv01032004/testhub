// components/ProtectedRoute.tsx
import { ReactNode } from "react";
import { User } from "../types/User";

type Props = {
  user: User;
  allowedRoles: string[]; // danh sách role được phép
  children: ReactNode;
};

export default function RoleGuard({ user, allowedRoles, children }: Props) {
  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <div className="p-6 text-center text-red-500 font-semibold">
        Bạn không có quyền truy cập trang này.
      </div>
    );
  }

  return <>{children}</>;
}
