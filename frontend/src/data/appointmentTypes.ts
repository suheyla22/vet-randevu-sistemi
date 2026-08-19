import { Syringe, Stethoscope, Scissors, Smile, Bug, HeartPulse, Thermometer, MoreHorizontal } from "lucide-react";

export interface AppointmentTypeOption {
  value: string;
  label: string;
  icon: typeof Syringe;
}

export const APPOINTMENT_TYPES: AppointmentTypeOption[] = [
  { value: "asi", label: "Aşı", icon: Syringe },
  { value: "rutin_kontrol", label: "Rutin Kontrol", icon: Stethoscope },
  { value: "tuy_bakim", label: "Tüy Kesimi ve Bakım", icon: Scissors },
  { value: "dis_bakimi", label: "Diş Bakımı", icon: Smile },
  { value: "parazit_tedavisi", label: "Parazit Tedavisi", icon: Bug },
  { value: "kisirlastirma", label: "Kısırlaştırma", icon: HeartPulse },
  { value: "hastalik_yaralanma", label: "Hastalık / Yaralanma", icon: Thermometer },
  { value: "diger", label: "Diğer", icon: MoreHorizontal },
];

export const APPOINTMENT_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  APPOINTMENT_TYPES.map((t) => [t.value, t.label])
);
