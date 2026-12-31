import {
  PortfolioArtwork,
  PortfolioCategory,
  portfolioArtworks,
  portfolioCategories,
} from "./portfolio";

/**
 * 作品集資料層：Firestore 單一文件 `publicPortfolio/data` 為正式來源，
 * 公開頁與管理頁共用。文件不存在、讀取失敗或內容不合法時，
 * 一律 fallback 到靜態 portfolio.ts，確保公開頁不空白、不破版。
 *
 * 安全規則（firestore.rules）：publicPortfolio 可公開 get，
 * create/update/delete 僅限繪師本人（isArtist UID）。
 */

export const PORTFOLIO_OWNER_EMAIL = "lunar72016@gmail.com";
export const PORTFOLIO_DOC_PATH = ["publicPortfolio", "data"] as const;

export interface PortfolioData {
  version: 1;
  categories: PortfolioCategory[];
  artworks: PortfolioArtwork[];
  /** 下一張新作品的數字 id（只增不減，刪除不重用）。 */
  nextArtworkId: number;
  updatedAt: number;
}

/** 由現有靜態資料建立快照（首次匯入 Firestore 用）。 */
export function buildStaticPortfolioData(now = Date.now()): PortfolioData {
  const maxId = portfolioArtworks.reduce((max, a) => Math.max(max, a.id), 0);
  return {
    version: 1,
    categories: portfolioCategories.map((c) => ({ ...c })),
    artworks: portfolioArtworks.map((a) => ({ ...a })),
    nextArtworkId: maxId + 1,
    updatedAt: now,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/**
 * 驗證並正規化 Firestore 讀到的資料；不合法回傳 null（呼叫端 fallback 靜態資料）。
 * 分類名稱/說明/敏感旗標以靜態資料為準（四語言文案靠分類 id 對應），
 * Firestore 只決定封面；作品清單與順序完全以 Firestore 為準。
 */
export function normalizePortfolioData(raw: unknown): PortfolioData | null {
  if (!isRecord(raw)) return null;
  if (!Array.isArray(raw.artworks) || raw.artworks.length === 0) return null;

  const validCategoryIds = new Set(portfolioCategories.map((c) => c.id));
  const artworks: PortfolioArtwork[] = [];
  const seenIds = new Set<number>();
  for (const item of raw.artworks) {
    if (!isRecord(item)) continue;
    const id = asNumber(item.id, NaN);
    const categoryId = asNumber(item.categoryId, NaN);
    const imageUrl = asString(item.imageUrl);
    const thumbUrl = asString(item.thumbUrl, imageUrl);
    if (!Number.isInteger(id) || id <= 0 || seenIds.has(id)) continue;
    if (!validCategoryIds.has(categoryId) || !imageUrl) continue;
    seenIds.add(id);
    artworks.push({
      id,
      categoryId,
      title: asString(item.title),
      description: asString(item.description),
      imageUrl,
      thumbUrl,
      width: asNumber(item.width, 1600) || 1600,
      height: asNumber(item.height, 1600) || 1600,
      isSensitive: item.isSensitive === true,
    });
  }
  if (artworks.length === 0) return null;

  const coverByCategory = new Map<number, string>();
  if (Array.isArray(raw.categories)) {
    for (const item of raw.categories) {
      if (!isRecord(item)) continue;
      const id = asNumber(item.id, NaN);
      const coverUrl = asString(item.coverUrl);
      if (validCategoryIds.has(id) && coverUrl) coverByCategory.set(id, coverUrl);
    }
  }
  const categories = portfolioCategories.map((c) => ({
    ...c,
    coverUrl: coverByCategory.get(c.id) ?? c.coverUrl,
  }));

  const maxId = artworks.reduce((max, a) => Math.max(max, a.id), 0);
  const nextArtworkId = Math.max(asNumber(raw.nextArtworkId, 0), maxId + 1);

  return {
    version: 1,
    categories,
    artworks,
    nextArtworkId,
    updatedAt: asNumber(raw.updatedAt, 0),
  };
}

/** Cloudinary secure_url 插入轉換參數（縮圖 w_640 / 燈箱 w_1200）。 */
export function cloudinaryTransformUrl(secureUrl: string, width: number): string {
  const marker = "/upload/";
  const index = secureUrl.indexOf(marker);
  if (index < 0) return secureUrl;
  const head = secureUrl.slice(0, index + marker.length);
  const tail = secureUrl.slice(index + marker.length);
  return `${head}w_${width},c_limit,f_auto,q_auto/${tail}`;
}

async function loadFirestore() {
  const [{ firestoreDb }, firestore] = await Promise.all([
    import("./firebase"),
    import("firebase/firestore"),
  ]);
  if (!firestoreDb) return null;
  return { db: firestoreDb, ...firestore };
}

/**
 * 訂閱 Firestore 作品資料。資料不存在/不合法/讀取失敗時不呼叫 onData，
 * 呼叫端維持靜態 fallback。回傳取消訂閱函式。
 */
export function subscribePortfolioData(onData: (data: PortfolioData) => void): () => void {
  let cancelled = false;
  let unsubscribe: (() => void) | null = null;
  void loadFirestore()
    .then((loaded) => {
      if (!loaded || cancelled) return;
      const ref = loaded.doc(loaded.db, ...PORTFOLIO_DOC_PATH);
      unsubscribe = loaded.onSnapshot(
        ref,
        (snapshot) => {
          if (!snapshot.exists()) return;
          const data = normalizePortfolioData(snapshot.data());
          if (data) onData(data);
        },
        () => {
          // 讀取失敗（例如規則未設定）：維持靜態 fallback，不打擾訪客。
        },
      );
    })
    .catch(() => undefined);
  return () => {
    cancelled = true;
    unsubscribe?.();
  };
}

export type PortfolioDocState =
  | { status: "missing" }
  | { status: "ready"; data: PortfolioData }
  | { status: "invalid" };

/** 管理頁用：訂閱文件狀態（含不存在/不合法），錯誤走 onError。 */
export function subscribePortfolioDoc(
  onState: (state: PortfolioDocState) => void,
  onError: (error: unknown) => void,
): () => void {
  let cancelled = false;
  let unsubscribe: (() => void) | null = null;
  void loadFirestore()
    .then((loaded) => {
      if (!loaded) {
        if (!cancelled) onError(new Error("Firebase 尚未設定完成"));
        return;
      }
      if (cancelled) return;
      const ref = loaded.doc(loaded.db, ...PORTFOLIO_DOC_PATH);
      unsubscribe = loaded.onSnapshot(
        ref,
        (snapshot) => {
          if (!snapshot.exists()) {
            onState({ status: "missing" });
            return;
          }
          const data = normalizePortfolioData(snapshot.data());
          onState(data ? { status: "ready", data } : { status: "invalid" });
        },
        onError,
      );
    })
    .catch(onError);
  return () => {
    cancelled = true;
    unsubscribe?.();
  };
}

/** 寫入整份作品資料（管理頁所有變更共用，單一文件原子更新）。 */
export async function savePortfolioData(data: PortfolioData): Promise<void> {
  const loaded = await loadFirestore();
  if (!loaded) throw new Error("Firebase 尚未設定完成");
  const ref = loaded.doc(loaded.db, ...PORTFOLIO_DOC_PATH);
  await loaded.setDoc(ref, { ...data, updatedAt: Date.now() });
}

/**
 * 一次性匯入靜態資料。先確認文件不存在才寫入，絕不覆寫既有資料；
 * 若文件已存在回傳 false。
 */
export async function importStaticPortfolioData(): Promise<boolean> {
  const loaded = await loadFirestore();
  if (!loaded) throw new Error("Firebase 尚未設定完成");
  const ref = loaded.doc(loaded.db, ...PORTFOLIO_DOC_PATH);
  const existing = await loaded.getDoc(ref);
  if (existing.exists()) return false;
  await loaded.setDoc(ref, buildStaticPortfolioData());
  return true;
}

/**
 * 分類內拖曳排序：把 categoryId 分類的第 fromIndex 件移到第 toIndex 位，
 * 其他分類作品在整體清單中的位置不變。索引超出範圍時原樣回傳。
 */
export function reorderArtworksInCategory(
  artworks: PortfolioArtwork[],
  categoryId: number,
  fromIndex: number,
  toIndex: number,
): PortfolioArtwork[] {
  const siblings = artworks.filter((a) => a.categoryId === categoryId);
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= siblings.length ||
    toIndex >= siblings.length
  ) {
    return artworks;
  }
  const reordered = [...siblings];
  const [moved] = reordered.splice(fromIndex, 1);
  reordered.splice(toIndex, 0, moved);
  let cursor = 0;
  return artworks.map((a) => (a.categoryId === categoryId ? reordered[cursor++] : a));
}

/**
 * 拖曳中依被拖項目中心點位置算出目前應落入的索引。
 * tops/heights 為拖曳開始時各項目相對清單頂部的量測值（px）。
 */
export function computeDragTargetIndex(
  tops: number[],
  heights: number[],
  fromIndex: number,
  dy: number,
): number {
  if (tops.length === 0) return fromIndex;
  const center = tops[fromIndex] + heights[fromIndex] / 2 + dy;
  let target = fromIndex;
  for (let i = 0; i < tops.length; i++) {
    if (i === fromIndex) continue;
    const mid = tops[i] + heights[i] / 2;
    if (i > fromIndex && center > mid) target = Math.max(target, i);
    if (i < fromIndex && center < mid) target = Math.min(target, i);
  }
  return Math.max(0, Math.min(tops.length - 1, target));
}
