import {
  CalendarDays,
  ChartColumn,
  ClipboardCheck,
  MessageSquare,
  Clock,
  Coins,
  GraduationCap,
  Home,
  Settings,
  Wallet,
} from "lucide-react";

export const navigationItems = [
  {
    key: "overview",
    label: "Tổng quan",
    icon: Home,
  },
  { key: "calendar", label: "Lịch dạy", icon: CalendarDays, mobileLabel: "Lịch" },
  {
    key: "classes",
    label: "Lớp học của tôi",
    icon: Wallet,
    mobileLabel: "Lớp",
    mobileIcon: GraduationCap,
  },
  {
    key: "makeup",
    label: "Lịch phát sinh",
    icon: Clock,
    mobileLabel: "Phát sinh",
  },
  {
    key: "salary",
    label: "Thống kê",
    icon: Coins,
    mobileIcon: ChartColumn,
  },
  { key: "reconcile", label: "Đối soát", icon: ClipboardCheck },
  {
    key: "reviews",
    label: "Nhận xét",
    icon: MessageSquare,
  },
  { key: "holidays", label: "Ngày nghỉ", icon: CalendarDays },
  {
    key: "settings",
    label: "Cài đặt",
    icon: Settings,
  },
];

export const mobileNavigationItems = ["overview", "calendar", "salary", "makeup"].map(
  key => navigationItems.find(item => item.key === key),
);
