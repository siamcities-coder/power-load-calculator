import { ApplianceInput } from "./calc";

// ค่าไฟเริ่มต้น (บาท/หน่วย) — ปรับได้ที่หัวเว็บ
export const DEFAULT_RATE = 4.5;

// ข้อมูลตัวอย่าง (ไฟบ้าน 230V) — ผู้ใช้ลบ/แก้ได้
export const SAMPLE_APPLIANCES: ApplianceInput[] = [
  { name: "เครื่องปรับอากาศ", voltage: 230, hoursPerDay: 8, mode: "watt", value: 1200 },
  { name: "ตู้เย็น", voltage: 230, hoursPerDay: 24, mode: "watt", value: 150 },
  { name: "เครื่องทำน้ำอุ่น", voltage: 230, hoursPerDay: 1, mode: "watt", value: 3500 },
  { name: "โทรทัศน์", voltage: 230, hoursPerDay: 5, mode: "watt", value: 100 },
  { name: "หลอดไฟ LED (รวม)", voltage: 230, hoursPerDay: 6, mode: "watt", value: 60 },
  { name: "พัดลม", voltage: 230, hoursPerDay: 10, mode: "amp", value: 0.3 },
  { name: "เครื่องซักผ้า", voltage: 230, hoursPerDay: 1, mode: "watt", value: 500 },
];
