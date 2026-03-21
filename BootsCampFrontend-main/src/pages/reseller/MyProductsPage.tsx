// ─── pages/reseller/MyProductsPage.tsx ────────────────────────────────────────
import { useState } from "react";
import type { FC } from "react";
import { PageHeader, EmptyState } from "../../components/Layout";
import { Table, Tr, Td }          from "../../components/Table";
import { Btn }                    from "../../components/Btn";
import { Modal }                  from "../../components/Modal";
import { Alert }                  from "../../components/Alert";
import { FieldWrap, Inp }         from "../../components/Form";
import { T, F }                   from "../../styles/tokens";
import type { ShopProduct }       from "../../types";

const PAGE_SIZE = 15;

interface MyProductsPageProps {
  shopProducts:  ShopProduct[];
  onRemove:      (id: number) => void;
  onUpdatePrice: (sp: ShopProduct, price: number) => void;
}

export const MyProductsPage: FC<MyProductsPageProps> = ({ shopProducts, onRemove, onUpdatePrice }) => {
  const [editTarget,   setEditTarget]   = useState<ShopProduct | null>(null);
  const [page,         setPage]         = useState(1);
  const [newPrice,     setNewPrice]     = useState("");
  const [priceError,   setPriceError]   = useState("");
  const [removeTarget, setRemoveTarget] = useState<ShopProduct | null>(null);

  const totalPages = Math.max(1, Math.ceil(shopProducts.length / PAGE_SIZE));
  const safePage   = Math.min(page, totalPages);
  const pageRows   = shopProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleUpdatePrice = (): void => {
    const p = Number(newPrice);
    if (!newPrice || isNaN(p) || p < editTarget!.minPrice) {
      setPriceError(`ราคาต้อง ≥ ฿${editTarget!.minPrice.toLocaleString()}`);
      return;
    }
    onUpdatePrice(editTarget!, p);
   
    setEditTarget(null);
  };

  return (
    <div>
      <PageHeader title="สินค้าในร้านของฉัน"/>

      {shopProducts.length === 0
        ? <EmptyState icon="🏪" message="ยังไม่มีสินค้าในร้าน — ไปเลือกสินค้าจาก Catalog" />
        : (
          <>
          <Table headers={["รูป","ชื่อสินค้า","ราคาทุน","ขั้นต่ำ","ราคาขาย","กำไร/ชิ้น","สต็อก","จัดการ"]}>
            {pageRows.map(sp => (
              <Tr key={sp.id}>
                <Td>
                  <div style={{ width: 42, height: 42, borderRadius: 7, background: T.surface2, border: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>📦</div>
                </Td>
                <Td style={{ fontWeight: 600 }}>{sp.name}</Td>
                <Td style={{ color: T.yellow, fontWeight: 600 }}>฿{sp.cost.toLocaleString()}</Td>
                <Td style={{ color: T.red,    fontWeight: 600 }}>฿{sp.minPrice.toLocaleString()}</Td>
                <Td style={{ color: T.accent, fontWeight: 700 }}>฿{sp.sellingPrice.toLocaleString()}</Td>
                <Td style={{ color: T.green,  fontWeight: 700 }}>฿{(sp.sellingPrice - sp.cost).toLocaleString()}</Td>
                <Td>
                  <span style={{ color: sp.stock > 0 ? T.green : T.red, fontWeight: 600 }}>
                    {sp.stock > 0 ? sp.stock : "หมด"}
                  </span>
                </Td>
                <Td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <Btn variant="info"   size="sm" onClick={() => { setEditTarget(sp); setNewPrice(String(sp.sellingPrice)); setPriceError(""); }}>✏️ ราคา</Btn>
                    <Btn variant="danger" size="sm" onClick={() => setRemoveTarget(sp)}>✕ เอาออก</Btn>
                  </div>
                </Td>
              </Tr>
            ))}
          </Table>
          {/* Pagination */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 18, flexWrap: "wrap", gap: 10 }}>
            <span style={{ color: T.muted, fontSize: 12, ...F }}>
              แสดง {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, shopProducts.length)} จาก {shopProducts.length} รายการ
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
        )
      }

      {/* Edit price modal */}
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title={`แก้ไขราคา — ${editTarget?.name}`} width={380}>
        {editTarget && (
          <div>
            <Alert type="info" message={`ราคาขั้นต่ำ: ฿${editTarget.minPrice.toLocaleString()} | ราคาทุน: ฿${editTarget.cost.toLocaleString()}`} />
            <FieldWrap label="ราคาขายใหม่ (บาท)" required error={priceError}>
              <Inp type="number" value={newPrice} onChange={e => { setNewPrice(e.target.value); setPriceError(""); }} error={priceError} autoFocus />
              {Number(newPrice) >= editTarget.minPrice && (
                <p style={{ color: T.green, fontSize: 12, margin: "4px 0 0", ...F }}>
                  กำไร: ฿{(Number(newPrice) - editTarget.cost).toLocaleString()} / ชิ้น
                </p>
              )}
            </FieldWrap>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn variant="ghost"   onClick={() => setEditTarget(null)}>ยกเลิก</Btn>
              <Btn variant="primary" onClick={handleUpdatePrice}>💾 บันทึก</Btn>
            </div>
          </div>
        )}
      </Modal>

      {/* Remove confirm modal */}
      <Modal open={!!removeTarget} onClose={() => setRemoveTarget(null)} title="ยืนยันเอาสินค้าออก" width={380}>
        <p style={{ color: T.muted, ...F, marginTop: 0 }}>
          เอา <strong style={{ color: T.text }}>"{removeTarget?.name}"</strong> ออกจากร้านของคุณ?
          <br /><span style={{ fontSize: 12, color: T.dim }}>สินค้าจะยังอยู่ใน Catalog สามารถเพิ่มกลับได้</span>
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Btn variant="ghost"  onClick={() => setRemoveTarget(null)}>ยกเลิก</Btn>
          <Btn variant="danger" onClick={() => { onRemove(removeTarget!.id); setRemoveTarget(null); }}>
            ✕ เอาออก
          </Btn>
        </div>
      </Modal>
    </div>
  );
};