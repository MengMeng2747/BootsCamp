// ─── pages/reseller/OrdersPage.tsx ────────────────────────────────────────────
import { useState } from "react";
import type { FC } from "react";
import { PageHeader, EmptyState } from "../../components/Layout";
import { Table, Tr, Td }          from "../../components/Table";
import { Modal }                  from "../../components/Modal";
import { Alert }                  from "../../components/Alert";
import { StatusBadge }            from "../../components/StatusBadge";
import { T, F }                   from "../../styles/tokens";
import type { ResellerUser, Order, OrderStatus } from "../../types";

type FilterId = "all" | OrderStatus;

const PAGE_SIZE = 15;

interface OrdersPageProps {
  user:   ResellerUser;
  orders: Order[];
}

export const OrdersPage: FC<OrdersPageProps> = ({ user, orders }) => {
  const [detail, setDetail] = useState<Order | null>(null);
  const [filter, setFilter] = useState<FilterId>("all");
  const [page,   setPage]   = useState(1);

  const myOrders = orders.filter(o => o.resellerId === user.id);

  // เรียงล่าสุดขึ้นก่อน
  const sorted = [...myOrders].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleFilter = (f: FilterId) => { setFilter(f); setPage(1); };

  const filtered   = filter === "all" ? sorted : sorted.filter(o => o.status === filter);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage   = Math.min(page, totalPages);
  const rows       = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const fmt = (d: string) =>
    new Date(d).toLocaleDateString("th-TH", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  const tabs = [
    { id: "all",       label: "ทั้งหมด",      count: myOrders.length },
    { id: "pending",   label: "รอจัดส่ง",     count: myOrders.filter(o => o.status === "pending").length },
    { id: "shipped",   label: "จัดส่งแล้ว",   count: myOrders.filter(o => o.status === "shipped").length },
    { id: "completed", label: "เสร็จสมบูรณ์", count: myOrders.filter(o => o.status === "completed").length },
  ];

  return (
    <div>
      <PageHeader title="ออเดอร์ร้านของฉัน"/>
      <Alert type="info" message="คุณเห็นเฉพาะออเดอร์จากร้านของตัวเองเท่านั้น ไม่เห็นออเดอร์ร้านอื่น" />

      {/* Tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {tabs.map(t => {
          const active = filter === t.id;
          return (
            <button key={t.id} onClick={() => handleFilter(t.id as FilterId)}
              style={{ padding: "7px 14px", borderRadius: 7, cursor: "pointer", fontSize: 13, ...F, fontWeight: active ? 700 : 400, border: "none", background: active ? T.accent : T.surface, color: active ? "#0d1117" : T.muted, outline: active ? "none" : `1px solid ${T.border}` }}>
              {t.label} <span style={{ opacity: .7, fontSize: 11 }}>({t.count})</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? <EmptyState icon="🛒" message="ไม่มีออเดอร์" /> : (
        <>
          <Table headers={["เลขออเดอร์","ลูกค้า","สินค้า","ยอดขาย","กำไรของฉัน","วันที่","สถานะ"]}>
            {rows.map(o => {
              const isDone = ["shipped","completed"].includes(o.status);
              return (
                <Tr key={o.id}>
                  <Td>
                    <button onClick={() => setDetail(o)} style={{ background: "none", border: "none", color: T.accent, cursor: "pointer", fontWeight: 700, fontSize: 12, padding: 0, ...F, textDecoration: "underline" }}>
                      {o.id}
                    </button>
                  </Td>
                  <Td style={{ fontWeight: 600 }}>{o.customer}</Td>
                  <Td style={{ color: T.muted, fontSize: 12 }}>
                    {o.items.map(i => `${i.productName} ×${i.qty}`).join(", ")}
                  </Td>
                  <Td style={{ color: T.green,  fontWeight: 700 }}>฿{o.totalSale.toLocaleString()}</Td>
                  <Td style={{ color: isDone ? T.orange : T.dim, fontWeight: isDone ? 700 : 400 }}>
                    {isDone ? `฿${o.totalProfit.toLocaleString()}` : "รอจัดส่ง"}
                  </Td>
                  <Td style={{ color: T.dim, fontSize: 12 }}>{fmt(o.date)}</Td>
                  <Td><StatusBadge status={o.status} /></Td>
                </Tr>
              );
            })}
          </Table>

          {/* Pagination — แสดงตลอด */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 18, flexWrap: "wrap", gap: 10 }}>
            <span style={{ color: T.muted, fontSize: 12, ...F }}>
              แสดง {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} จาก {filtered.length} รายการ
            </span>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={safePage === 1}
                style={{ padding: "6px 14px", borderRadius: 7, border: `1px solid ${T.border}`, background: safePage === 1 ? T.surface2 : T.surface, color: safePage === 1 ? T.dim : T.muted, cursor: safePage === 1 ? "not-allowed" : "pointer", fontSize: 13, ...F }}>
                ← ก่อนหน้า
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  style={{ width: 34, height: 34, borderRadius: 7, border: "none", background: p === safePage ? T.accent : T.surface, color: p === safePage ? "#0d1117" : T.muted, cursor: "pointer", fontWeight: p === safePage ? 700 : 400, fontSize: 13, outline: p === safePage ? "none" : `1px solid ${T.border}` }}>
                  {p}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={safePage === totalPages}
                style={{ padding: "6px 14px", borderRadius: 7, border: `1px solid ${T.border}`, background: safePage === totalPages ? T.surface2 : T.surface, color: safePage === totalPages ? T.dim : T.muted, cursor: safePage === totalPages ? "not-allowed" : "pointer", fontSize: 13, ...F }}>
                ถัดไป →
              </button>
            </div>
          </div>
        </>
      )}

      {/* Detail modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`รายละเอียด — ${detail?.id ?? ""}`} width={500}>
        {detail && (
          <div>
            {([
              ["เลขออเดอร์",   detail.id],
              ["ลูกค้า",       detail.customer],
              ["เบอร์โทร",     detail.phone || "—"],
              ["ที่อยู่จัดส่ง", detail.address || "—"],
              ["วันที่สั่ง",   new Date(detail.date).toLocaleString("th-TH")],
            ] as [string,string][]).map(([k,v]) => (
              <div key={k} style={{ display: "flex", padding: "9px 0", borderBottom: `1px solid ${T.border2}`, gap: 12 }}>
                <span style={{ color: T.muted, fontSize: 12, width: 110, flexShrink: 0, ...F }}>{k}</span>
                <span style={{ color: T.text,  fontSize: 13, ...F }}>{v}</span>
              </div>
            ))}
            <div style={{ display: "flex", padding: "9px 0", borderBottom: `1px solid ${T.border2}`, gap: 12 }}>
              <span style={{ color: T.muted, fontSize: 12, width: 110, flexShrink: 0, ...F }}>สถานะ</span>
              <StatusBadge status={detail.status} />
            </div>

            <div style={{ marginTop: 14 }}>
              <div style={{ color: T.muted, fontSize: 12, fontWeight: 700, marginBottom: 8, ...F }}>รายการสินค้า</div>
              {detail.items && detail.items.length > 0 ? (
                detail.items.map((item, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: T.surface2, borderRadius: 7, marginBottom: 6 }}>
                    <span style={{ color: T.text, fontSize: 13, ...F }}>{item.productName} × {item.qty}</span>
                    <span style={{ color: T.green, fontWeight: 700, fontSize: 13, ...F }}>
                      ฿{(item.sellingPrice * item.qty).toLocaleString()}
                    </span>
                  </div>
                ))
              ) : (
                <div style={{ color: T.muted, fontSize: 12, ...F }}>ไม่มีข้อมูลสินค้า</div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 12px", borderTop: `1px solid ${T.border}`, marginTop: 4 }}>
                <span style={{ color: T.muted, fontSize: 13, ...F }}>ยอดรวม</span>
                <span style={{ color: T.green, fontWeight: 700, fontSize: 15, ...F }}>฿{detail.totalSale.toLocaleString()} บาท</span>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderTop: `1px solid ${T.border}`, marginTop: 8 }}>
              <span style={{ color: T.muted, fontSize: 13, ...F }}>กำไรของฉัน</span>
              <span style={{ color: T.orange, fontWeight: 700, fontSize: 16, ...F }}>฿{detail.totalProfit.toLocaleString()}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};