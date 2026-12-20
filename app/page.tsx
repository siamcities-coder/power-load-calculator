"use client";

import { useMemo, useState } from "react";
import {
  Appliance,
  ApplianceInput,
  InputMode,
  calculate,
  fmt,
  validate,
} from "@/lib/calc";
import { DEFAULT_RATE, SAMPLE_APPLIANCES } from "@/lib/sampleData";

let idCounter = 0;
const newId = () => `a_${Date.now()}_${idCounter++}`;

// สร้างรายการเริ่มต้นจากข้อมูลตัวอย่าง
function buildInitial(rate: number): Appliance[] {
  return SAMPLE_APPLIANCES.map((a) => {
    const r = calculate(a, rate)!;
    return { id: newId(), ...a, ...r };
  });
}

interface FormState {
  name: string;
  voltage: string;
  hoursPerDay: string;
  mode: InputMode;
  value: string;
}

const emptyForm: FormState = {
  name: "",
  voltage: "230",
  hoursPerDay: "",
  mode: "watt",
  value: "",
};

export default function Home() {
  const [rate, setRate] = useState<number>(DEFAULT_RATE);
  const [items, setItems] = useState<Appliance[]>(() =>
    buildInitial(DEFAULT_RATE)
  );
  const [form, setForm] = useState<FormState>(emptyForm);
  const [touched, setTouched] = useState(false);
  const [search, setSearch] = useState("");

  // เมื่อเปลี่ยนเรทค่าไฟ → คิดพลังงาน/ค่าไฟใหม่ทั้งลิสต์
  function handleRate(v: string) {
    const r = parseFloat(v);
    const rr = Number.isFinite(r) && r >= 0 ? r : 0;
    setRate(rr);
    setItems((prev) =>
      prev.map((it) => {
        const c = calculate(it, rr);
        return c ? { ...it, ...c } : it;
      })
    );
  }

  // แปลงฟอร์มเป็นตัวเลข
  const parsed = useMemo(
    () => ({
      name: form.name,
      voltage: parseFloat(form.voltage),
      hoursPerDay: parseFloat(form.hoursPerDay),
      value: parseFloat(form.value),
    }),
    [form]
  );

  const validation = useMemo(() => validate(parsed), [parsed]);

  // พรีวิวผลแบบเรียลไทม์
  const preview = useMemo(() => {
    const input: ApplianceInput = {
      name: parsed.name,
      voltage: parsed.voltage,
      hoursPerDay: parsed.hoursPerDay,
      mode: form.mode,
      value: parsed.value,
    };
    return calculate(input, rate);
  }, [parsed, form.mode, rate]);

  function addItem() {
    setTouched(true);
    if (!validation.ok || !preview) return;
    const input: ApplianceInput = {
      name: parsed.name.trim(),
      voltage: parsed.voltage,
      hoursPerDay: parsed.hoursPerDay,
      mode: form.mode,
      value: parsed.value,
    };
    setItems((prev) => [{ id: newId(), ...input, ...preview }, ...prev]);
    setForm({ ...emptyForm, voltage: form.voltage });
    setTouched(false);
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  // สรุปรวม
  const totals = useMemo(() => {
    return items.reduce(
      (acc, it) => {
        acc.power += it.power;
        acc.energy += it.energy;
        acc.cost += it.cost;
        return acc;
      },
      { power: 0, energy: 0, cost: 0 }
    );
  }, [items]);

  // กราฟ: พลังงานแต่ละเครื่อง เรียงมาก→น้อย
  const chartData = useMemo(() => {
    const sorted = [...items].sort((a, b) => b.energy - a.energy);
    const max = sorted.length ? sorted[0].energy : 0;
    return { sorted, max };
  }, [items]);

  // ตาราง: ค้นหาตามชื่อ
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((it) => it.name.toLowerCase().includes(q));
  }, [items, search]);

  const showErr = (field: keyof typeof validation.errors) =>
    touched && validation.errors[field];

  return (
    <div className="wrap">
      {/* ================= HEADER ================= */}
      <header className="app-header">
        <h1 className="app-title">
          <span className="bolt">⚡</span> ระบบคำนวณโหลดไฟฟ้าในบ้าน
        </h1>
        <p className="app-sub">
          กรอกเครื่องใช้ไฟฟ้า แล้วคำนวณกำลังไฟ (P), กระแส (I), ความต้านทาน (R),
          พลังงาน และค่าไฟต่อเดือน
        </p>

        <div className="rate-row">
          <label htmlFor="rate">เรทค่าไฟ</label>
          <input
            id="rate"
            type="number"
            min={0}
            step={0.01}
            value={rate}
            onChange={(e) => handleRate(e.target.value)}
          />
          <span className="unit">บาท / หน่วย (kWh)</span>
        </div>

        <div className="formulas">
          <div className="formula">
            P = V × I<span>กำลังไฟ (วัตต์)</span>
          </div>
          <div className="formula">
            I = P ÷ V<span>กระแส (แอมป์)</span>
          </div>
          <div className="formula">
            R = V ÷ I<span>ความต้านทาน (โอห์ม)</span>
          </div>
          <div className="formula">
            E = P × ชม. × 30 ÷ 1000<span>พลังงาน (kWh/เดือน)</span>
          </div>
          <div className="formula">
            ค่าไฟ = E × เรท<span>บาท/เดือน</span>
          </div>
        </div>
      </header>

      {/* ================= การ์ดสรุป 4 อัน ================= */}
      <section className="summary">
        <div className="card a">
          <div className="label">🔌 จำนวนเครื่อง</div>
          <div className="value">
            {items.length}
            <small>รายการ</small>
          </div>
        </div>
        <div className="card b">
          <div className="label">⚡ กำลังไฟรวม</div>
          <div className="value">
            {fmt(totals.power)}
            <small>W</small>
          </div>
        </div>
        <div className="card c">
          <div className="label">📊 พลังงานรวม</div>
          <div className="value">
            {fmt(totals.energy)}
            <small>kWh/เดือน</small>
          </div>
        </div>
        <div className="card d">
          <div className="label">💰 ค่าไฟรวม</div>
          <div className="value">
            {fmt(totals.cost)}
            <small>บาท/เดือน</small>
          </div>
        </div>
      </section>

      <div className="grid-2">
        {/* ================= ฟอร์มกรอก ================= */}
        <section className="panel">
          <h2>
            เพิ่มเครื่องใช้ไฟฟ้า <span className="tag">input</span>
          </h2>

          <div className="field">
            <label>ชื่อเครื่องใช้ไฟฟ้า</label>
            <input
              type="text"
              placeholder="เช่น เครื่องปรับอากาศ"
              className={showErr("name") ? "err" : ""}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {showErr("name") && (
              <div className="err-msg">{validation.errors.name}</div>
            )}
          </div>

          <div className="field">
            <label>แรงดันไฟฟ้า V (โวลต์)</label>
            <input
              type="number"
              min={0}
              step="any"
              placeholder="230"
              className={showErr("voltage") ? "err" : ""}
              value={form.voltage}
              onChange={(e) => setForm({ ...form, voltage: e.target.value })}
            />
            {showErr("voltage") && (
              <div className="err-msg">{validation.errors.voltage}</div>
            )}
          </div>

          <div className="field">
            <label>ชั่วโมงต่อวัน</label>
            <input
              type="number"
              min={0}
              max={24}
              step="any"
              placeholder="เช่น 8"
              className={showErr("hoursPerDay") ? "err" : ""}
              value={form.hoursPerDay}
              onChange={(e) =>
                setForm({ ...form, hoursPerDay: e.target.value })
              }
            />
            {showErr("hoursPerDay") && (
              <div className="err-msg">{validation.errors.hoursPerDay}</div>
            )}
          </div>

          <div className="field">
            <label>หน่วยที่กรอก</label>
            <div className="mode-toggle">
              <button
                type="button"
                className={form.mode === "watt" ? "active" : ""}
                onClick={() => setForm({ ...form, mode: "watt" })}
              >
                วัตต์ (W)
              </button>
              <button
                type="button"
                className={form.mode === "amp" ? "active" : ""}
                onClick={() => setForm({ ...form, mode: "amp" })}
              >
                แอมป์ (A)
              </button>
            </div>
          </div>

          <div className="field">
            <label>
              {form.mode === "watt" ? "กำลังไฟ (วัตต์)" : "กระแส (แอมป์)"}
            </label>
            <input
              type="number"
              min={0}
              step="any"
              placeholder={form.mode === "watt" ? "เช่น 1200" : "เช่น 5.2"}
              className={showErr("value") ? "err" : ""}
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
            />
            {showErr("value") && (
              <div className="err-msg">{validation.errors.value}</div>
            )}
          </div>

          {/* พรีวิวผลเรียลไทม์ */}
          <div className="preview">
            <div className="ptitle">// ผลคำนวณ (พรีวิว)</div>
            <div className="preview-grid">
              <div className="pv">
                <div className="k">P — กำลังไฟ</div>
                <div className="v">{preview ? fmt(preview.power) : "-"} W</div>
              </div>
              <div className="pv">
                <div className="k">I — กระแส</div>
                <div className="v">
                  {preview ? fmt(preview.current) : "-"} A
                </div>
              </div>
              <div className="pv">
                <div className="k">R — ความต้านทาน</div>
                <div className="v">
                  {preview ? fmt(preview.resistance) : "-"} Ω
                </div>
              </div>
              <div className="pv">
                <div className="k">พลังงาน</div>
                <div className="v">
                  {preview ? fmt(preview.energy) : "-"}
                </div>
              </div>
              <div className="pv cost">
                <div className="k">ค่าไฟ/เดือน</div>
                <div className="v">
                  {preview ? fmt(preview.cost) : "-"} ฿
                </div>
              </div>
            </div>
          </div>

          <button
            className="btn"
            onClick={addItem}
            disabled={touched && !validation.ok}
          >
            + เพิ่มเข้าลิสต์
          </button>
        </section>

        {/* ================= กราฟ + ตาราง ================= */}
        <div>
          <section className="panel chart">
            <h2>
              พลังงานแต่ละเครื่อง <span className="tag">kWh/เดือน</span>
            </h2>
            {chartData.sorted.length === 0 ? (
              <div className="empty">ยังไม่มีข้อมูล</div>
            ) : (
              chartData.sorted.map((it) => (
                <div className="bar-row" key={it.id}>
                  <div className="bar-name" title={it.name}>
                    {it.name}
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${
                          chartData.max > 0
                            ? (it.energy / chartData.max) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <div className="bar-val">{fmt(it.energy)} kWh</div>
                </div>
              ))
            )}
          </section>

          <section className="panel">
            <h2>
              รายการเครื่องใช้ไฟฟ้า <span className="tag">table</span>
            </h2>
            <div className="table-tools">
              <input
                className="search"
                type="text"
                placeholder="🔍 ค้นหาชื่อเครื่อง..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <span className="unit" style={{ color: "var(--text-dim)" }}>
                แสดง {filtered.length}/{items.length} รายการ
              </span>
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>ชื่อเครื่อง</th>
                    <th>V</th>
                    <th>ชม./วัน</th>
                    <th>หน่วย</th>
                    <th>P (W)</th>
                    <th>I (A)</th>
                    <th>R (Ω)</th>
                    <th>kWh/เดือน</th>
                    <th>บาท/เดือน</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="empty">
                        {items.length === 0
                          ? "ยังไม่มีรายการ — เพิ่มเครื่องใช้ไฟฟ้าทางซ้าย"
                          : "ไม่พบรายการที่ค้นหา"}
                      </td>
                    </tr>
                  ) : (
                    filtered.map((it) => (
                      <tr key={it.id}>
                        <td>{it.name}</td>
                        <td>{fmt(it.voltage, 0)}</td>
                        <td>{fmt(it.hoursPerDay, 0)}</td>
                        <td>
                          <span className="pill">
                            {it.mode === "watt" ? "W" : "A"}
                          </span>
                        </td>
                        <td>{fmt(it.power)}</td>
                        <td>{fmt(it.current)}</td>
                        <td>{fmt(it.resistance)}</td>
                        <td>{fmt(it.energy)}</td>
                        <td>{fmt(it.cost)}</td>
                        <td>
                          <button
                            className="del-btn"
                            onClick={() => removeItem(it.id)}
                            aria-label={`ลบ ${it.name}`}
                          >
                            ลบ
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {items.length > 0 && (
                  <tfoot>
                    <tr>
                      <td>รวมทั้งหมด</td>
                      <td colSpan={3}></td>
                      <td>{fmt(totals.power)}</td>
                      <td colSpan={2}></td>
                      <td>{fmt(totals.energy)}</td>
                      <td>{fmt(totals.cost)}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </section>

          <div className="footer">
            // สื่อการเรียนรู้วิศวกรรมไฟฟ้า · P=VI · พลังงาน=P·t·30/1000
          </div>
        </div>
      </div>
    </div>
  );
}
