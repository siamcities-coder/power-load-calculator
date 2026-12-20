// ===================================================================
// สูตรคำนวณโหลดไฟฟ้า (Electrical Load Formulas)
//   P = V × I         (กำลังไฟฟ้า, วัตต์)
//   I = P / V         (กระแส, แอมป์)
//   R = V / I         (ความต้านทาน, โอห์ม)
//   พลังงาน = P × ชั่วโมง/วัน × 30 ÷ 1000   (kWh/เดือน)
//   ค่าไฟ    = พลังงาน × เรท                 (บาท/เดือน)
// ===================================================================

export type InputMode = "watt" | "amp";

export interface ApplianceInput {
  name: string;
  voltage: number; // V
  hoursPerDay: number; // ชั่วโมง/วัน
  mode: InputMode;
  value: number; // ค่าที่กรอก: วัตต์ (ถ้า mode=watt) หรือ แอมป์ (ถ้า mode=amp)
}

export interface CalcResult {
  power: number; // P (W)
  current: number; // I (A)
  resistance: number; // R (Ω)
  energy: number; // kWh/เดือน
  cost: number; // บาท/เดือน
}

export interface Appliance extends ApplianceInput, CalcResult {
  id: string;
}

export interface ValidationResult {
  ok: boolean;
  errors: Record<string, string>;
}

const DAYS_PER_MONTH = 30;

/**
 * ตรวจสอบ input — กันหารศูนย์, ค่าต้อง > 0, ต้องมีชื่อเครื่อง
 */
export function validate(input: {
  name: string;
  voltage: number;
  hoursPerDay: number;
  value: number;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.name || input.name.trim() === "") {
    errors.name = "กรุณากรอกชื่อเครื่องใช้ไฟฟ้า";
  }
  if (!Number.isFinite(input.voltage) || input.voltage <= 0) {
    errors.voltage = "แรงดัน (V) ต้องมากกว่า 0";
  }
  if (!Number.isFinite(input.hoursPerDay) || input.hoursPerDay <= 0) {
    errors.hoursPerDay = "ชั่วโมงต่อวันต้องมากกว่า 0";
  } else if (input.hoursPerDay > 24) {
    errors.hoursPerDay = "ชั่วโมงต่อวันต้องไม่เกิน 24";
  }
  if (!Number.isFinite(input.value) || input.value <= 0) {
    errors.value = "ค่าต้องมากกว่า 0";
  }

  return { ok: Object.keys(errors).length === 0, errors };
}

/**
 * คำนวณ P, I, R, พลังงาน, ค่าไฟ จาก input และเรทค่าไฟ
 * คืน null ถ้าข้อมูลไม่ครบ/ไม่ถูกต้อง (กันหารศูนย์)
 */
export function calculate(
  input: ApplianceInput,
  rate: number
): CalcResult | null {
  const { voltage, hoursPerDay, mode, value } = input;

  // กันหารศูนย์และค่าติดลบ
  if (voltage <= 0 || hoursPerDay <= 0 || value <= 0) return null;

  let power: number;
  let current: number;

  if (mode === "watt") {
    power = value; // P
    current = power / voltage; // I = P / V
  } else {
    current = value; // I
    power = voltage * current; // P = V × I
  }

  if (current <= 0) return null; // กันหารศูนย์ตอนคิด R
  const resistance = voltage / current; // R = V / I

  const energy = (power * hoursPerDay * DAYS_PER_MONTH) / 1000; // kWh/เดือน
  const cost = energy * (rate > 0 ? rate : 0); // บาท/เดือน

  return { power, current, resistance, energy, cost };
}

/** ตัวเลขอ่านง่าย */
export function fmt(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return "-";
  return n.toLocaleString("th-TH", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}
