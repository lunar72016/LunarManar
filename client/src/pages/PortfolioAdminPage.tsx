import { useFirebaseAuth } from "@/contexts/FirebaseAuthContext";
import { describeFirebaseAuthError } from "@/lib/firebase";
import { PortfolioArtwork } from "@/lib/portfolio";
import {
  PORTFOLIO_OWNER_EMAIL,
  PortfolioData,
  PortfolioDocState,
  cloudinaryTransformUrl,
  computeDragTargetIndex,
  importStaticPortfolioData,
  reorderArtworksInCategory,
  savePortfolioData,
  subscribePortfolioDoc,
} from "@/lib/portfolioStore";
import { ArrowDown, ArrowUp, ClipboardList, EyeOff, GripVertical, ImagePlus, LogOut, Star, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

/**
 * 不公開的作品集管理頁（#/portfolio-admin）。
 * 僅本人 Google 帳號（PORTFOLIO_OWNER_EMAIL）可進入；
 * Firestore 規則另以繪師 UID 限制寫入，程式檢查只是第一層。
 * 資料存 Firestore publicPortfolio/data，公開作品集頁即時讀取。
 */

const pine = "#1f382c";
const gold = "#d4a359";
const cloud = "#f8f9fa";
const snow = "#edf1ef";
const graphite = "#4a5568";

const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  background: "linear-gradient(160deg, #f3ecdb, #e7efe4 55%, #eef3ea)",
  color: pine,
  fontFamily: '"Noto Sans TC", "PingFang TC", sans-serif',
  padding: "20px 14px 48px",
};
const cardStyle: React.CSSProperties = {
  background: cloud,
  border: "1px solid rgba(212,163,89,0.45)",
  borderRadius: 20,
  padding: 18,
};
const primaryButton: React.CSSProperties = {
  background: gold,
  color: pine,
  border: "none",
  borderRadius: 999,
  padding: "10px 22px",
  fontWeight: 700,
  fontSize: 15,
  cursor: "pointer",
};
const ghostButton: React.CSSProperties = {
  background: "transparent",
  color: pine,
  border: `1px solid ${gold}`,
  borderRadius: 999,
  padding: "8px 16px",
  fontWeight: 600,
  fontSize: 14,
  cursor: "pointer",
};
const smallButton: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  background: snow,
  color: pine,
  border: "1px solid rgba(212,163,89,0.5)",
  borderRadius: 999,
  padding: "5px 11px",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};
const inputStyle: React.CSSProperties = {
  border: "1px solid #c9d6cd",
  borderRadius: 12,
  padding: "9px 12px",
  fontSize: 15,
  background: "#fffdf7",
  color: pine,
  width: "100%",
  boxSizing: "border-box",
};

function CenteredCard({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ ...pageStyle, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...cardStyle, maxWidth: 420, width: "100%", textAlign: "center" }}>{children}</div>
    </div>
  );
}

/** 瀏覽器端壓縮：最長邊 1600px、JPEG q84（透明圖墊白底）。 */
async function compressImage(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("瀏覽器不支援圖片壓縮");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.84));
  if (!blob) throw new Error("圖片壓縮失敗");
  return { blob, width, height };
}

/** 上傳 Cloudinary（unsigned preset，public_id 帶時間戳確保唯一、不覆寫既有圖）。 */
async function uploadToCloudinary(blob: Blob): Promise<string> {
  const form = new FormData();
  form.append("file", blob, "artwork.jpg");
  form.append("upload_preset", "portfolio");
  form.append("folder", "portfolio");
  form.append("public_id", `artwork-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const res = await fetch("https://api.cloudinary.com/v1_1/bbvd3eqz/image/upload", {
    method: "POST",
    body: form,
  });
  const data = (await res.json().catch(() => null)) as { secure_url?: string; error?: { message?: string } } | null;
  if (!res.ok || !data?.secure_url) {
    throw new Error(data?.error?.message ?? `上傳失敗（HTTP ${res.status}）`);
  }
  return data.secure_url;
}

/** 拖曳排序進行中的狀態（render 用）。shift = 被拖項目高度+間距，其他項目讓位距離。 */
interface DragInfo {
  id: number;
  fromIndex: number;
  overIndex: number;
  dy: number;
  shift: number;
}

interface DragSession extends DragInfo {
  startY: number;
  startScrollY: number;
  lastClientY: number;
  tops: number[];
  heights: number[];
}

export default function PortfolioAdminPage() {
  const auth = useFirebaseAuth();
  const [docState, setDocState] = useState<PortfolioDocState | null>(null);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [categoryId, setCategoryId] = useState(1);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadSensitive, setUploadSensitive] = useState(false);
  // 樂觀更新：儲存中先顯示新資料，Firestore 快照回來後清除；儲存失敗清除即還原。
  const [localData, setLocalData] = useState<PortfolioData | null>(null);
  const [dragInfo, setDragInfo] = useState<DragInfo | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef(new Map<number, HTMLElement>());
  const dragRef = useRef<DragSession | null>(null);
  const autoScrollRaf = useRef<number | null>(null);

  const isOwner = auth.user?.email === PORTFOLIO_OWNER_EMAIL;

  useEffect(() => {
    if (!isOwner) return;
    return subscribePortfolioDoc(setDocState, (error) => {
      setLoadError(error instanceof Error ? error.message : String(error));
    });
  }, [isOwner]);

  useEffect(() => {
    setLocalData(null);
  }, [docState]);

  const data = localData ?? (docState?.status === "ready" ? docState.data : null);
  const categoryArtworks = useMemo(
    () => (data ? data.artworks.filter((a) => a.categoryId === categoryId) : []),
    [data, categoryId],
  );
  const activeCategory = data?.categories.find((c) => c.id === categoryId);

  if (auth.loading) {
    return (
      <CenteredCard>
        <p style={{ margin: 0 }}>確認登入狀態中…</p>
      </CenteredCard>
    );
  }

  if (!auth.user) {
    return (
      <CenteredCard>
        <h1 style={{ fontFamily: '"Noto Serif TC", serif', fontSize: 24, margin: "0 0 8px" }}>作品集管理</h1>
        <p style={{ color: graphite, lineHeight: 1.7, margin: "0 0 18px" }}>
          這是不公開的管理頁面，請以本人 Google 帳號登入。
        </p>
        {auth.googleSignInIssue && (
          <p style={{ color: "#b3261e", lineHeight: 1.6 }}>{auth.googleSignInIssue}</p>
        )}
        <button
          style={primaryButton}
          onClick={() => {
            auth.clearGoogleSignInIssue();
            void auth.signInWithGoogle().catch((error) => setNotice(describeFirebaseAuthError(error)));
          }}
        >
          以 Google 登入
        </button>
        {notice && <p style={{ color: "#b3261e", lineHeight: 1.6 }}>{notice}</p>}
      </CenteredCard>
    );
  }

  if (!isOwner) {
    return (
      <CenteredCard>
        <h1 style={{ fontFamily: '"Noto Serif TC", serif', fontSize: 24, margin: "0 0 8px" }}>無權限</h1>
        <p style={{ color: graphite, lineHeight: 1.7 }}>
          目前登入的帳號（{auth.user.email ?? "未知"}）不是作品集管理者，無法使用此頁面。
        </p>
        <button style={ghostButton} onClick={() => void auth.signOut()}>
          登出並切換帳號
        </button>
      </CenteredCard>
    );
  }

  const runSave = async (next: PortfolioData, successMessage: string) => {
    setBusy(true);
    setNotice("");
    setLocalData(next);
    try {
      await savePortfolioData(next);
      setNotice(successMessage);
    } catch (error) {
      setLocalData(null);
      setNotice(`儲存失敗，已還原：${error instanceof Error ? error.message : String(error)}（若為權限錯誤，請確認 Firestore 規則已設定）`);
    } finally {
      setBusy(false);
    }
  };

  const handleImport = async () => {
    if (!window.confirm("把目前網站上的 173 件作品與 11 個分類封面匯入 Firestore？匯入後公開頁改讀 Firestore，之後用此頁管理。")) return;
    setBusy(true);
    setNotice("");
    try {
      const imported = await importStaticPortfolioData();
      setNotice(imported ? "匯入完成，公開作品集已改讀 Firestore。" : "Firestore 已有資料，未覆寫。");
    } catch (error) {
      setNotice(`匯入失敗：${error instanceof Error ? error.message : String(error)}（若為權限錯誤，請確認 Firestore 規則已設定）`);
    } finally {
      setBusy(false);
    }
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !data) return;
    setBusy(true);
    setNotice("");
    try {
      const added: PortfolioArtwork[] = [];
      let nextId = data.nextArtworkId;
      for (const file of Array.from(files)) {
        const { blob, width, height } = await compressImage(file);
        const secureUrl = await uploadToCloudinary(blob);
        added.push({
          id: nextId,
          categoryId,
          title: files.length === 1 ? uploadTitle.trim() : "",
          description: "",
          imageUrl: cloudinaryTransformUrl(secureUrl, 1200),
          thumbUrl: cloudinaryTransformUrl(secureUrl, 640),
          width,
          height,
          isSensitive: uploadSensitive || categoryId === 11,
        });
        nextId += 1;
      }
      await savePortfolioData({
        ...data,
        artworks: [...data.artworks, ...added],
        nextArtworkId: nextId,
      });
      setUploadTitle("");
      setNotice(`已新增 ${added.length} 件作品到「${activeCategory?.name ?? ""}」。`);
    } catch (error) {
      setNotice(`新增失敗：${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const moveArtwork = (artwork: PortfolioArtwork, dir: -1 | 1) => {
    if (!data) return;
    const siblings = data.artworks.filter((a) => a.categoryId === artwork.categoryId);
    const index = siblings.findIndex((a) => a.id === artwork.id);
    const target = siblings[index + dir];
    if (!target) return;
    const artworks = [...data.artworks];
    const i = artworks.findIndex((a) => a.id === artwork.id);
    const j = artworks.findIndex((a) => a.id === target.id);
    [artworks[i], artworks[j]] = [artworks[j], artworks[i]];
    void runSave({ ...data, artworks }, "順序已更新。");
  };

  // ---- 拖曳排序（pointer events，支援手機觸控） ----
  // 把手 touch-action: none 防止拖曳時頁面跟著捲動；靠近視窗上下緣自動捲動。
  // 拖曳中只做視覺位移（被拖項目跟手指、其他項目讓位），放開才寫 Firestore。
  const updateDrag = (clientY: number) => {
    const session = dragRef.current;
    if (!session) return;
    session.lastClientY = clientY;
    session.dy = clientY - session.startY + (window.scrollY - session.startScrollY);
    session.overIndex = computeDragTargetIndex(session.tops, session.heights, session.fromIndex, session.dy);
    setDragInfo({
      id: session.id,
      fromIndex: session.fromIndex,
      overIndex: session.overIndex,
      dy: session.dy,
      shift: session.shift,
    });
  };

  const stopAutoScroll = () => {
    if (autoScrollRaf.current !== null) {
      cancelAnimationFrame(autoScrollRaf.current);
      autoScrollRaf.current = null;
    }
  };

  const autoScrollStep = () => {
    const session = dragRef.current;
    if (!session) return;
    const edge = 90;
    const y = session.lastClientY;
    let speed = 0;
    if (y < edge) speed = -Math.ceil((edge - y) / 6);
    else if (y > window.innerHeight - edge) speed = Math.ceil((y - (window.innerHeight - edge)) / 6);
    if (speed !== 0) {
      window.scrollBy(0, speed);
      updateDrag(y);
    }
    autoScrollRaf.current = requestAnimationFrame(autoScrollStep);
  };

  const startDrag = (event: React.PointerEvent<HTMLElement>, artwork: PortfolioArtwork, index: number) => {
    if (busy || dragRef.current || categoryArtworks.length < 2) return;
    const rects = categoryArtworks.map((a) => itemRefs.current.get(a.id)?.getBoundingClientRect());
    if (rects.some((r) => !r)) return;
    const measured = rects as DOMRect[];
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const gap = measured.length > 1 ? Math.max(0, measured[1].top - measured[0].bottom) : 12;
    const session: DragSession = {
      id: artwork.id,
      fromIndex: index,
      overIndex: index,
      dy: 0,
      shift: measured[index].height + gap,
      startY: event.clientY,
      startScrollY: window.scrollY,
      lastClientY: event.clientY,
      tops: measured.map((r) => r.top - measured[0].top),
      heights: measured.map((r) => r.height),
    };
    dragRef.current = session;
    setDragInfo({ id: session.id, fromIndex: index, overIndex: index, dy: 0, shift: session.shift });
    setNotice("");
    stopAutoScroll();
    autoScrollRaf.current = requestAnimationFrame(autoScrollStep);
  };

  const endDrag = (commit: boolean) => {
    const session = dragRef.current;
    if (!session) return;
    dragRef.current = null;
    stopAutoScroll();
    setDragInfo(null);
    if (!commit || !data || session.overIndex === session.fromIndex) return;
    const artworks = reorderArtworksInCategory(data.artworks, categoryId, session.fromIndex, session.overIndex);
    void runSave({ ...data, artworks }, "順序已更新。");
  };

  const deleteArtwork = (artwork: PortfolioArtwork) => {
    if (!data) return;
    if (!window.confirm(`刪除這件作品？（Cloudinary 圖檔保留，只從作品集移除）`)) return;
    const artworks = data.artworks.filter((a) => a.id !== artwork.id);
    const categories = data.categories.map((c) => {
      if (c.id !== artwork.categoryId || c.coverUrl !== artwork.thumbUrl) return c;
      const fallback = artworks.find((a) => a.categoryId === c.id);
      return fallback ? { ...c, coverUrl: fallback.thumbUrl } : c;
    });
    void runSave({ ...data, artworks, categories }, "作品已刪除。");
  };

  const setCover = (artwork: PortfolioArtwork) => {
    if (!data) return;
    const categories = data.categories.map((c) =>
      c.id === artwork.categoryId ? { ...c, coverUrl: artwork.thumbUrl } : c,
    );
    void runSave({ ...data, categories }, `已設為「${activeCategory?.name ?? ""}」封面。`);
  };

  const updateArtwork = (artwork: PortfolioArtwork, patch: Partial<PortfolioArtwork>, message: string) => {
    if (!data) return;
    const artworks = data.artworks.map((a) => (a.id === artwork.id ? { ...a, ...patch } : a));
    // 移到其他分類時排到該分類最後
    const reordered =
      patch.categoryId !== undefined && patch.categoryId !== artwork.categoryId
        ? [...artworks.filter((a) => a.id !== artwork.id), artworks.find((a) => a.id === artwork.id)!]
        : artworks;
    void runSave({ ...data, artworks: reordered }, message);
  };

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 12,
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <div>
            <h1 style={{ fontFamily: '"Noto Serif TC", serif', fontSize: 26, margin: 0 }}>作品集管理</h1>
            <p style={{ color: graphite, margin: "4px 0 0", fontSize: 14 }}>
              {auth.user.email}
              {data ? `・共 ${data.artworks.length} 件作品` : ""}
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <a href="#/" style={{ ...ghostButton, textDecoration: "none", whiteSpace: "nowrap" }}>
              <ClipboardList size={14} style={{ verticalAlign: -2 }} /> 委託單管理
            </a>
            <a href="#/portfolio" style={{ ...ghostButton, textDecoration: "none", whiteSpace: "nowrap" }}>
              看公開作品集
            </a>
            <button style={ghostButton} onClick={() => void auth.signOut()}>
              <LogOut size={14} style={{ verticalAlign: -2 }} /> 登出
            </button>
          </div>
        </header>

        {notice && (
          <p
            style={{
              ...cardStyle,
              padding: "12px 16px",
              marginBottom: 14,
              color: notice.includes("失敗") ? "#b3261e" : pine,
              lineHeight: 1.6,
            }}
          >
            {notice}
          </p>
        )}
        {loadError && (
          <p style={{ ...cardStyle, padding: "12px 16px", marginBottom: 14, color: "#b3261e", lineHeight: 1.6 }}>
            讀取 Firestore 失敗：{loadError}（請確認 Firestore 規則已設定 publicPortfolio 權限）
          </p>
        )}

        {!docState && !loadError && <p>載入作品資料中…</p>}

        {docState?.status === "missing" && (
          <div style={cardStyle}>
            <h2 style={{ marginTop: 0, fontSize: 19 }}>尚未匯入資料</h2>
            <p style={{ color: graphite, lineHeight: 1.7 }}>
              Firestore 裡還沒有作品資料。匯入目前網站上的 173 件作品與 11 個分類封面後，
              公開作品集改讀 Firestore，之後新增、刪除、換封面、排序都在這裡操作，不用再改程式。
            </p>
            <button style={primaryButton} disabled={busy} onClick={() => void handleImport()}>
              {busy ? "匯入中…" : "匯入現有作品"}
            </button>
          </div>
        )}

        {docState?.status === "invalid" && (
          <div style={cardStyle}>
            <h2 style={{ marginTop: 0, fontSize: 19 }}>資料格式異常</h2>
            <p style={{ color: graphite, lineHeight: 1.7 }}>
              Firestore 裡的作品資料無法解析，公開頁目前顯示靜態備援資料。請聯絡木木檢查，不要直接覆寫。
            </p>
          </div>
        )}

        {data && (
          <>
            <div
              style={{
                display: "flex",
                gap: 8,
                overflowX: "auto",
                paddingBottom: 6,
                marginBottom: 14,
                WebkitOverflowScrolling: "touch",
              }}
            >
              {data.categories.map((c) => {
                const count = data.artworks.filter((a) => a.categoryId === c.id).length;
                const active = c.id === categoryId;
                return (
                  <button
                    key={c.id}
                    onClick={() => setCategoryId(c.id)}
                    style={{
                      ...smallButton,
                      whiteSpace: "nowrap",
                      background: active ? pine : snow,
                      color: active ? gold : pine,
                      padding: "8px 14px",
                      fontSize: 14,
                    }}
                  >
                    {c.name} {count}
                  </button>
                );
              })}
            </div>

            <section style={{ ...cardStyle, marginBottom: 16 }}>
              <h2 style={{ marginTop: 0, fontSize: 18 }}>
                新增圖片到「{activeCategory?.name}」
              </h2>
              <div style={{ display: "grid", gap: 10 }}>
                <input
                  style={inputStyle}
                  placeholder="標題（選填，多張上傳時不套用）"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                />
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15 }}>
                  <input
                    type="checkbox"
                    checked={uploadSensitive || categoryId === 11}
                    disabled={categoryId === 11}
                    onChange={(e) => setUploadSensitive(e.target.checked)}
                  />
                  敏感內容（模糊遮罩，點按才顯示）{categoryId === 11 ? "（特殊需求固定開啟）" : ""}
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: "none" }}
                  onChange={(e) => void handleFiles(e.target.files)}
                />
                <button
                  style={{ ...primaryButton, justifySelf: "start" }}
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus size={16} style={{ verticalAlign: -3 }} /> {busy ? "處理中…" : "選圖片上傳"}
                </button>
                <p style={{ color: graphite, fontSize: 13, margin: 0, lineHeight: 1.6 }}>
                  上傳前會自動壓縮（最長邊 1600px），新作品排在分類最後，可再用拉桿拖曳或上下移調整順序。
                </p>
              </div>
            </section>

            {categoryArtworks.length > 1 && (
              <p style={{ color: graphite, fontSize: 13, margin: "0 0 10px", lineHeight: 1.6 }}>
                按住每張左側的拉桿上下拖曳即可調整順序，放開後自動儲存。
              </p>
            )}
            <section style={{ display: "grid", gap: 12 }}>
              {categoryArtworks.map((artwork, index) => {
                const isCover = activeCategory?.coverUrl === artwork.thumbUrl;
                const isDragged = dragInfo?.id === artwork.id;
                let dragTransform: string | undefined;
                if (dragInfo) {
                  if (isDragged) dragTransform = `translateY(${dragInfo.dy}px) scale(1.015)`;
                  else if (dragInfo.fromIndex < index && index <= dragInfo.overIndex)
                    dragTransform = `translateY(${-dragInfo.shift}px)`;
                  else if (dragInfo.overIndex <= index && index < dragInfo.fromIndex)
                    dragTransform = `translateY(${dragInfo.shift}px)`;
                  else dragTransform = "translateY(0px)";
                }
                const displayIndex = isDragged && dragInfo ? dragInfo.overIndex : index;
                return (
                  <article
                    key={artwork.id}
                    ref={(el) => {
                      if (el) itemRefs.current.set(artwork.id, el);
                      else itemRefs.current.delete(artwork.id);
                    }}
                    style={{
                      ...cardStyle,
                      display: "flex",
                      gap: 10,
                      padding: 14,
                      alignItems: "flex-start",
                      position: "relative",
                      transform: dragTransform,
                      transition: dragInfo && !isDragged ? "transform 180ms ease" : undefined,
                      zIndex: isDragged ? 6 : undefined,
                      boxShadow: isDragged ? "0 14px 34px rgba(31,56,44,0.28)" : undefined,
                      borderColor: isDragged ? gold : undefined,
                    }}
                  >
                    <button
                      type="button"
                      aria-label={`拖曳排序第 ${index + 1} 張`}
                      title="按住拖曳排序"
                      disabled={busy || categoryArtworks.length < 2}
                      onPointerDown={(e) => startDrag(e, artwork, index)}
                      onPointerMove={(e) => {
                        if (dragRef.current?.id === artwork.id) updateDrag(e.clientY);
                      }}
                      onPointerUp={() => endDrag(true)}
                      onPointerCancel={() => endDrag(false)}
                      onContextMenu={(e) => e.preventDefault()}
                      style={{
                        alignSelf: "stretch",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 34,
                        flexShrink: 0,
                        border: "1px solid rgba(212,163,89,0.5)",
                        borderRadius: 12,
                        background: isDragged ? gold : snow,
                        color: pine,
                        cursor: isDragged ? "grabbing" : "grab",
                        touchAction: "none",
                        userSelect: "none",
                        WebkitUserSelect: "none",
                        WebkitTouchCallout: "none",
                        padding: 0,
                      }}
                    >
                      <GripVertical size={20} />
                    </button>
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <img
                        src={artwork.thumbUrl}
                        alt={artwork.title || `作品 ${artwork.id}`}
                        style={{
                          width: 84,
                          height: 84,
                          objectFit: "cover",
                          borderRadius: 14,
                          display: "block",
                          filter: artwork.isSensitive ? "blur(10px)" : undefined,
                        }}
                      />
                      {isCover && (
                        <span
                          style={{
                            position: "absolute",
                            left: 4,
                            bottom: 4,
                            background: gold,
                            color: pine,
                            fontSize: 11,
                            fontWeight: 700,
                            borderRadius: 999,
                            padding: "2px 8px",
                          }}
                        >
                          封面
                        </span>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0, display: "grid", gap: 8 }}>
                      <div style={{ fontSize: 13, color: graphite }}>
                        第 {displayIndex + 1} 張・編號 {artwork.id}
                        {artwork.isSensitive ? "・敏感內容" : ""}
                      </div>
                      <input
                        key={`${artwork.id}-${artwork.title}`}
                        style={{ ...inputStyle, padding: "7px 10px", fontSize: 14 }}
                        placeholder="標題（選填）"
                        defaultValue={artwork.title}
                        disabled={busy || dragInfo !== null}
                        onBlur={(e) => {
                          const title = e.target.value.trim();
                          if (title !== artwork.title) updateArtwork(artwork, { title }, "標題已更新。");
                        }}
                      />
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                        <button style={smallButton} disabled={busy || dragInfo !== null || index === 0} onClick={() => moveArtwork(artwork, -1)}>
                          <ArrowUp size={13} /> 上移
                        </button>
                        <button
                          style={smallButton}
                          disabled={busy || dragInfo !== null || index === categoryArtworks.length - 1}
                          onClick={() => moveArtwork(artwork, 1)}
                        >
                          <ArrowDown size={13} /> 下移
                        </button>
                        <button style={smallButton} disabled={busy || dragInfo !== null || isCover} onClick={() => setCover(artwork)}>
                          <Star size={13} /> 設為封面
                        </button>
                        <button
                          style={smallButton}
                          disabled={busy || dragInfo !== null}
                          onClick={() =>
                            updateArtwork(
                              artwork,
                              { isSensitive: !artwork.isSensitive },
                              artwork.isSensitive ? "已取消敏感標記。" : "已標記為敏感內容。",
                            )
                          }
                        >
                          <EyeOff size={13} /> {artwork.isSensitive ? "取消打碼" : "打碼"}
                        </button>
                        <select
                          aria-label="移動到其他分類"
                          value={artwork.categoryId}
                          disabled={busy || dragInfo !== null}
                          onChange={(e) => {
                            const nextCategoryId = Number(e.target.value);
                            if (nextCategoryId !== artwork.categoryId) {
                              updateArtwork(artwork, { categoryId: nextCategoryId }, "已移動分類。");
                            }
                          }}
                          style={{ ...smallButton, appearance: "auto" }}
                        >
                          {data.categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                        <button
                          style={{ ...smallButton, color: "#b3261e", borderColor: "rgba(179,38,30,0.4)" }}
                          disabled={busy || dragInfo !== null}
                          onClick={() => deleteArtwork(artwork)}
                        >
                          <Trash2 size={13} /> 刪除
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
              {categoryArtworks.length === 0 && (
                <p style={{ color: graphite }}>這個分類目前沒有作品。</p>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
