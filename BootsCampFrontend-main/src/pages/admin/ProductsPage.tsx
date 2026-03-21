// ─── pages/admin/ProductsPage.tsx ─────────────────────────────────────────────
// BR-05: ไม่มีออเดอร์ค้าง → ลบได้   BR-06: มีออเดอร์ค้าง → ลบไม่ได้
import { useState } from "react";
import type { FC } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader, EmptyState } from "../../components/Layout";
import { Table, Tr, Td }          from "../../components/Table";
import { Btn }                    from "../../components/Btn";
import { Modal }                  from "../../components/Modal";
import { useToast }               from "../../hooks/useToast";
import { T, F }                   from "../../styles/tokens";
import type { Product, Order }    from "../../types";

interface ProductsPageProps {
  products:    Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders:      Order[];
}

export const ProductsPage: FC<ProductsPageProps> = ({ products, setProducts, orders }) => {
  const navigate                        = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [search,       setSearch]       = useState("");
  const [page,         setPage]         = useState(1);
  const [toast, showToast]              = useToast();

  const PAGE_SIZE = 15;

  const tryDelete = (p: Product) => {
    const blocking = orders.filter(o => o.productId === p.id && o.status !== "completed");
    if (blocking.length) { showToast("error", `ลบไม่ได้ — มีออเดอร์ค้าง ${blocking.length} รายการ (BR-06)`); return; }
    setDeleteTarget(p);
  };

  const doDelete = () => {
    if (!deleteTarget) return;
    setProducts(ps => ps.filter(p => p.id !== deleteTarget.id));
    showToast("success", `ลบ "${deleteTarget.name}" แล้ว`);
    setDeleteTarget(null);
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage   = Math.min(page, totalPages);
  const rows       = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <PageHeader
        title="จัดการสินค้า"
        action={<Btn variant="primary" icon="＋" onClick={() => navigate("/admin/products/add")}>เพิ่มสินค้า</Btn>}
      />
      {toast}
      <div style={{ marginBottom: 16 }}>
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="🔍 ค้นหาสินค้า..."
          style={{ padding:"8px 14px", background:T.surface, border:`1px solid ${T.border}`, borderRadius:8, color:T.text, fontSize:13, ...F, width:260, outline:"none" }} />
      </div>
      {rows.length === 0 ? <EmptyState icon="📦" message="ไม่พบสินค้า" /> : (
        <>
          <Table headers={["#","รูป","ชื่อสินค้า","ราคาทุน","ราคาขั้นต่ำ","กำไรขั้นต่ำ","สต็อก","จัดการ"]}>
            {rows.map((p,i) => (
              <Tr key={p.id}>
                <Td style={{ color:T.dim }}>{(safePage - 1) * PAGE_SIZE + i + 1}</Td>
              <Td>
                {p.imagePreview
                  ? <img src={p.imagePreview} alt={p.name} style={{ width:42, height:42, borderRadius:7, objectFit:"cover", border:`1px solid ${T.border}` }} />
                  : <div style={{ width:42, height:42, borderRadius:7, background:T.surface2, border:`1px solid ${T.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>📦</div>
                }
              </Td>
              <Td>
                <div style={{ fontWeight:600 }}>{p.name}</div>
                {p.description && <div style={{ color:T.muted, fontSize:11, maxWidth:180, overflow:"hidden", whiteSpace:"nowrap", textOverflow:"ellipsis" }}>{p.description}</div>}
              </Td>
              <Td style={{ color:T.yellow, fontWeight:600 }}>฿{p.cost.toLocaleString()}</Td>
              <Td style={{ color:T.green,  fontWeight:600 }}>฿{p.minPrice.toLocaleString()}</Td>
              <Td style={{ color:T.orange, fontWeight:600 }}>฿{(p.minPrice-p.cost).toLocaleString()}</Td>
              <Td><span style={{ color:p.stock>0?T.green:T.red, fontWeight:600 }}>{p.stock>0?p.stock:"หมด"}</span></Td>
              <Td>
                <div style={{ display:"flex", gap:6 }}>
                  <Btn variant="info"   size="sm" onClick={() => navigate(`/admin/products/edit/${p.id}`)}>✏️ แก้ไข</Btn>
                  <Btn variant="danger" size="sm" onClick={() => tryDelete(p)}>🗑 ลบ</Btn>
                </div>
              </Td>
              </Tr>
            ))}
          </Table>

          {/* Pagination */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 18, flexWrap: "wrap", gap: 10 }}>
            <span style={{ color: T.muted, fontSize: 12, ...F }}>
              แสดง {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} จาก {filtered.length} รายการ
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
        </>
      )}

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="ยืนยันการลบสินค้า" width={400}>
        <p style={{ color:T.muted, ...F, marginTop:0 }}>
          ลบ <strong style={{ color:T.text }}>"{deleteTarget?.name}"</strong>?<br />
          <span style={{ color:T.green, fontSize:12 }}>✓ ไม่มีออเดอร์ค้าง</span>
        </p>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
          <Btn variant="ghost"  onClick={() => setDeleteTarget(null)}>ยกเลิก</Btn>
          <Btn variant="danger" onClick={doDelete}>🗑 ยืนยันลบ</Btn>
        </div>
      </Modal>
    </div>
  );
};