// ─── pages/admin/ResellersPage.tsx ────────────────────────────────────────────
// BR-08: อนุมัติ → status=approved, Login ได้ทันที
// BR-09: ปฏิเสธ → status=rejected, Login ไม่ได้
import { useState } from "react";
import type { FC } from "react";
import { PageHeader, EmptyState } from "../../components/Layout";
import { Table, Tr, Td }          from "../../components/Table";
import { Btn }                    from "../../components/Btn";
import { StatusBadge }            from "../../components/StatusBadge";
import { useToast }               from "../../hooks/useToast";
import { T, F }                   from "../../styles/tokens";
import type { ResellerUser, ResellerStatus } from "../../types";

type TabId = "all" | ResellerStatus;

const TABS: { id: TabId; label: string }[] = [
  { id: "all",      label: "ทั้งหมด"    },
  { id: "pending",  label: "รออนุมัติ"  },
  { id: "approved", label: "อนุมัติแล้ว"},
  { id: "rejected", label: "ปฏิเสธแล้ว"},
];

interface ResellersPageProps {
  resellers:    ResellerUser[];
  setResellers: React.Dispatch<React.SetStateAction<ResellerUser[]>>;
}

export const ResellersPage: FC<ResellersPageProps> = ({ resellers, setResellers }) => {
  const [tab, setTab]      = useState<TabId>("all");
  const [page, setPage]    = useState(1);
  const [toast, showToast] = useToast();

  const PAGE_SIZE = 15;

  // BR-08
  const approve = (id: number): void => {
    setResellers(rs => rs.map(r => r.id === id ? { ...r, status: "approved" as ResellerStatus } : r));
    showToast("success", "อนุมัติแล้ว — ตัวแทน Login ได้ทันที");
  };

  // BR-09
  const reject = (id: number): void => {
    setResellers(rs => rs.map(r => r.id === id ? { ...r, status: "rejected" as ResellerStatus } : r));
    showToast("warning", "ปฏิเสธแล้ว — ตัวแทน Login ไม่ได้");
  };

  const countOf = (s: ResellerStatus) => resellers.filter(r => r.status === s).length;

  const filtered = tab === "all" ? resellers : resellers.filter(r => r.status === tab);
  const sorted   = [...filtered].sort((a, b) => b.id - a.id);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage   = Math.min(page, totalPages);
  const rows       = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <PageHeader title="จัดการตัวแทน"/>
      {toast}

      {/* Tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
        {TABS.map(t => {
          const count  = t.id === "all" ? resellers.length : countOf(t.id as ResellerStatus);
          const active = tab === t.id;
          return (
            <button key={t.id} onClick={() => { setTab(t.id); setPage(1); }}
              style={{ padding: "7px 14px", borderRadius: 7, cursor: "pointer", fontSize: 13, ...F, fontWeight: active ? 700 : 400, border: "none", background: active ? T.accent : T.surface, color: active ? "#0d1117" : T.muted, outline: active ? "none" : `1px solid ${T.border}` }}>
              {t.label} <span style={{ opacity: .7, fontSize: 11, marginLeft: 4 }}>({count})</span>
            </button>
          );
        })}
      </div>

      {rows.length === 0 ? (
        <EmptyState icon="👥" message="ไม่มีตัวแทนในหมวดนี้" />
      ) : (
        <div>
          <Table headers={["ชื่อ-นามสกุล","อีเมล","ชื่อร้าน","เบอร์โทร","วันที่สมัคร","สถานะ","จัดการ"]}>
            {rows.map(r => (
              <Tr key={r.id}>
                <Td style={{ fontWeight: 600 }}>{r.name}</Td>
                <Td style={{ color: T.muted, fontSize: 12 }}>{r.email}</Td>
                <Td style={{ fontWeight: 600, color: T.accent }}>{r.shopName || "—"}</Td>
                <Td style={{ color: T.muted, fontSize: 12 }}>{r.phone}</Td>
                <Td style={{ color: T.dim,   fontSize: 12 }}>
                  {(r as any).createdAt
                    ? new Date((r as any).createdAt).toLocaleDateString("th-TH", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
                    : "—"}
                </Td>
                <Td><StatusBadge status={r.status} /></Td>
                <Td>
                  <div style={{ display: "flex", gap: 6 }}>
                    {r.status === "pending"  && (<><Btn variant="success" size="sm" onClick={() => approve(r.id)}>✓ อนุมัติ</Btn><Btn variant="danger" size="sm" onClick={() => reject(r.id)}>✕ ปฏิเสธ</Btn></>)}
                    {r.status === "approved" && <Btn variant="danger"  size="sm" onClick={() => reject(r.id)}>ยกเลิกสิทธิ์</Btn>}
                    {r.status === "rejected" && <Btn variant="success" size="sm" onClick={() => approve(r.id)}>อนุมัติใหม่</Btn>}
                  </div>
                </Td>
              </Tr>
            ))}
          </Table>

          {/* Pagination */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 18, flexWrap: "wrap", gap: 10 }}>
            <span style={{ color: T.muted, fontSize: 12, ...F }}>
              แสดง {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, sorted.length)} จาก {sorted.length} รายการ
            </span>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={safePage === 1}
                style={{ padding: "6px 14px", borderRadius: 7, border: `1px solid ${T.border}`, background: safePage === 1 ? T.surface2 : T.surface, color: safePage === 1 ? T.dim : T.muted, cursor: safePage === 1 ? "not-allowed" : "pointer", fontSize: 13, ...F }}>
                ← ก่อนหน้า
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  style={{ width: 34, height: 34, borderRadius: 7, border: "none", background: p === safePage ? T.accent : T.surface, color: p === safePage ? "#0d1117" : T.muted, cursor: "pointer", fontWeight: p === safePage ? 700 : 400, fontSize: 13, outline: p === safePage ? "none" : `1px solid ${T.border}` }}>
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                style={{ padding: "6px 14px", borderRadius: 7, border: `1px solid ${T.border}`, background: safePage === totalPages ? T.surface2 : T.surface, color: safePage === totalPages ? T.dim : T.muted, cursor: safePage === totalPages ? "not-allowed" : "pointer", fontSize: 13, ...F }}>
                ถัดไป →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};