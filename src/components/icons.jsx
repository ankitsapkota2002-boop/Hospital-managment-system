import {
  LayoutDashboard, Users, UserRoundCheck, CalendarDays, Briefcase, BedSingle, Pill,
  FlaskConical, CreditCard, TriangleAlert, ChartLine, Bell, Shield, Settings, Plus,
  Search, Clock, CircleDollarSign,
} from "lucide-react";

export const icons = {
  dashboard: LayoutDashboard, users: Users, doctor: UserRoundCheck, calendar: CalendarDays,
  staff: Briefcase, bed: BedSingle, pill: Pill, flask: FlaskConical, card: CreditCard,
  alert: TriangleAlert, chart: ChartLine, bell: Bell, shield: Shield, settings: Settings,
  plus: Plus, search: Search, clock: Clock, cash: CircleDollarSign,
};

export function Icon({ name, size = 20, color, strokeWidth = 1.75 }) {
  const C = icons[name] || Users;
  return <C size={size} color={color} strokeWidth={strokeWidth} />;
}
