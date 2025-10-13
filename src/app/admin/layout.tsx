import type { Metadata } from "next";
import NotificationSystem from "@/components/ui/NotificationSystem";

export const metadata: Metadata = {
  title: "Admin - Hikari Electronics",
  description: "Admin panel for managing products",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl font-semibold text-gray-900">
            Admin Panel - Development Only
          </h1>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-6">
        {children}
      </div>
      <NotificationSystem />
    </div>
  );
}