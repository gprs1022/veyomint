"use client";

import {
  Bell,
  BookOpen,
  Building2,
  Coins,
  FileText,
  Globe2,
  GraduationCap,
  Inbox,
  IndianRupee,
  Layers,
  LayoutDashboard,
  ShieldAlert,
  ShoppingBag,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";

export const ADMIN_ICONS = {
  building: Building2,
  graduation: GraduationCap,
  file: FileText,
  globe: Globe2,
  shop: ShoppingBag,
  layout: LayoutDashboard,
  shield: ShieldAlert,
  users: Users,
  book: BookOpen,
  coins: Coins,
  inbox: Inbox,
  video: Video,
  rupee: IndianRupee,
  layers: Layers,
  bell: Bell,
} as const satisfies Record<string, LucideIcon>;

export type AdminIconKey = keyof typeof ADMIN_ICONS;