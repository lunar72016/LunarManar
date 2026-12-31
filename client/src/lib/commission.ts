import type { MultiplierRange, StudioSettings } from "@/lib/studioSettings";

export const commissionStatuses = ["inquiry", "confirmed", "awaiting_deposit", "queued", "sketching", "sketch_confirmed", "awaiting_balance", "finalizing", "completed", "archived"] as const;
export type CommissionStatus = (typeof commissionStatuses)[number];
export type PaymentState = "paid" | "unpaid" | "unrecorded";
export type LicenseOption = "commercial" | "promotion" | "buyout";
export type DeliveryPreference = "unspecified" | "date";
export type PrivacyMode = "open" | "permanent" | "until";
export type ScheduleType = "queued" | "reservation";

export const contactChannels = ["Facebook", "電子郵件", "Threads", "LINE", "Discord", "其他"];
export const artScopeOptions = ["大頭", "胸像", "半身", "全身", "服設", "特寫-眼睛", "特寫-手", "Q版"] as const;
export const finishLevelOptions = ["塗鴉", "鋪色", "重點色", "一般上色", "精緻", "寫實", "線稿"] as const;

/** 舊訂單/舊設定以「一般」儲存精緻度，讀取時對應為新名稱「一般上色」。 */
export function normalizeFinishLevel(value: string): FinishLevel {
  if (value === "一般") return "一般上色";
  return (finishLevelOptions as readonly string[]).includes(value) ? value as FinishLevel : "一般上色";
}
export const qSizeOptions = ["表情貼", "2頭身", "2.5頭身"] as const;
export const rushLevelOptions = ["一般加急", "中度加急", "高度加急", "極限加急"] as const;

export type ArtScope = (typeof artScopeOptions)[number];
export type FinishLevel = (typeof finishLevelOptions)[number];
export type QSize = (typeof qSizeOptions)[number];
export type RushLevel = (typeof rushLevelOptions)[number];

export type ArtworkItem = {
  id: string;
  characterCount: number;
  artScope: ArtScope;
  finishLevel: FinishLevel;
  qSize: QSize | null;
  note: string;
};

export type StatusHistoryEntry = { status: CommissionStatus; at: number; note?: string };

export type Commission = {
  id: string;
  orderCode: string;
  clientName: string;
  contactChannel: string;
  contactHandle: string;
  queueMonth: string;
  /** 手動調整月份後保留指定值；未覆寫時隨排單週次同步。 */
  queueMonthManual: boolean;
  queuePosition: number;
  /** 星期一 00:00 UTC；舊資料會從 queueMonth 正規化。 */
  scheduleWeekStart: number | null;
  /** 預約不列入一般排單，系統達排程門檻時自動轉換。 */
  scheduleType: ScheduleType;
  /** 以週一至週五為單位的預計工作天。 */
  estimatedWorkdays: number | null;
  /** Legacy fields retained so already-imported records still display correctly. */
  characterCount: number;
  artScopes: string[];
  customArtScope: string;
  finishLevels: string[];
  artworkItems: ArtworkItem[];
  hasBackground: boolean;
  backgroundNote: string;
  requirements: string;
  characterSettingNote: string;
  poseNote: string;
  costumeDesignNote: string;
  accessoryNote: string;
  isRush: boolean;
  rushLevel: RushLevel;
  licenses: LicenseOption[];
  rushFee: number | null;
  rushMultiplier: number | null;
  deliveryPreference: DeliveryPreference;
  dueDate: number | null;
  /** 寄墨主提出加急的實際日期；此日作為固定的急件層級判定基準。 */
  rushRequestedAt: number | null;
  privacyMode: PrivacyMode;
  privacyUntil: number | null;
  basePriceMin: number | null;
  basePriceMax: number | null;
  /** 組合底價或手動底價的未套用倍率值，避免滑桿調整時累積相乘。 */
  rawBasePrice: number | null;
  basePriceText: string;
  depositAmount: number | null;
  depositText: string;
  finalPrice: number | null;
  finalPriceText: string;
  balanceAmount: number | null;
  estimatedPrice: number | null;
  additionalAmount: number | null;
  additionalQuoteAmount: number | null;
  totalAmount: number | null;
  depositState: PaymentState;
  balanceState: PaymentState;
  additionalState: PaymentState;
  depositPaidAt: number | null;
  balancePaidAt: number | null;
  additionalPaidAt: number | null;
  paymentMethod: string;
  paymentNote: string;
  status: CommissionStatus;
  statusHistory: StatusHistoryEntry[];
  sketchSentAt: number | null;
  sketchConfirmedAt: number | null;
  revisionNote: string;
  completedAt: number | null;
  /** 封存案件保留於資料庫，但不再納入工作台與排單。 */
  archivedAt: number | null;
  /** 封存前的進度，用於重啟畫約時回歸原本流程。 */
  archivedFromStatus: Exclude<CommissionStatus, "archived"> | null;
  /** Reserved for the future public client form and progress portal. */
  clientPortal: { enabled: boolean; accessTokenHash: string | null; expiresAt: number | null; referenceFiles: string[] };
  shareEnabled: boolean;
  shareTokenHash: string | null;
  shareExpiresAt: number | null;
  sourceNote: string;
  createdAt: number;
  updatedAt: number;
};

export const statusMeta: Record<CommissionStatus, { label: string; tone: string }> = {
  inquiry: { label: "詢問中", tone: "bg-stone-100 text-stone-600 border-stone-200" },
  confirmed: { label: "已確認", tone: "bg-sky-50 text-sky-700 border-sky-200" },
  awaiting_deposit: { label: "等待訂金", tone: "bg-amber-50 text-amber-700 border-amber-200" },
  queued: { label: "排單中", tone: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  sketching: { label: "草稿製作", tone: "bg-violet-50 text-violet-700 border-violet-200" },
  sketch_confirmed: { label: "草稿確認", tone: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200" },
  awaiting_balance: { label: "等待尾款", tone: "bg-rose-50 text-rose-700 border-rose-200" },
  finalizing: { label: "完稿製作", tone: "bg-teal-50 text-teal-700 border-teal-200" },
  completed: { label: "完稿", tone: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  archived: { label: "已封存", tone: "bg-stone-100 text-stone-600 border-stone-200" },
};

const DAY_MS = 86_400_000;

/** 以使用者所在時區固定輸出西元年／月／日，避免瀏覽器語系差異影響業務日期呈現。 */
export function formatDisplayDate(value: number | null | undefined) {
  if (!value) return "未設定";
  const date = new Date(value);
  return `${date.getFullYear()}年${String(date.getMonth() + 1).padStart(2, "0")}月${String(date.getDate()).padStart(2, "0")}日`;
}

/** 日期選擇欄位的簡潔格式；未選取時顯示固定提示。 */
export function formatDateInput(value: number | null | undefined) {
  if (!value) return "yyyy/mm/dd";
  const date = new Date(value);
  return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, "0")}/${String(date.getDate()).padStart(2, "0")}`;
}

/** 解析西元 YYYY年MM月DD日、YYYY/MM/DD 或 YYYY-MM-DD，無效日期回傳 null。 */
export function parseGregorianDate(value: string, endOfDay = false) {
  const match = value.trim().match(/^(\d{4})\s*(?:年|[\/-])\s*(\d{1,2})\s*(?:月|[\/-])\s*(\d{1,2})\s*(?:日)?$/);
  if (!match) return null;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText); const month = Number(monthText); const day = Number(dayText);
  const date = new Date(year, month - 1, day, endOfDay ? 23 : 12, endOfDay ? 59 : 0, endOfDay ? 59 : 0, 0);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date.getTime() : null;
}

/** 僅比較本地曆日，避免同日不同時刻影響交稿與申請日的邊界判斷。 */
export function isDateAfter(value: number | null | undefined, limit: number | null | undefined) {
  if (!value || !limit) return false;
  const toDayKey = (timestamp: number) => {
    const date = new Date(timestamp);
    return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  };
  return toDayKey(value) > toDayKey(limit);
}

/** 將任意日期歸到該週星期一 00:00 UTC。 */
export function startOfWeek(value = Date.now()) {
  const date = new Date(value);
  const day = date.getUTCDay();
  date.setUTCDate(date.getUTCDate() + (day === 0 ? -6 : 1 - day));
  date.setUTCHours(0, 0, 0, 0);
  return date.getTime();
}

export function addWeeks(weekStart: number, count: number) { return startOfWeek(weekStart) + count * 7 * DAY_MS; }

/** 以該週週一歸屬月份，讓每月第一個週一顯示為該月份第一週。 */
export function weekLabel(weekStart: number | null | undefined) {
  if (!weekStart) return "尚未排定週次";
  const anchor = new Date(startOfWeek(weekStart));
  const month = anchor.getUTCMonth() + 1;
  const week = Math.floor((anchor.getUTCDate() - 1) / 7) + 1;
  return `${month}月第${["一", "二", "三", "四", "五", "六"][week - 1] ?? String(week)}週`;
}

function weekStartFromLegacyMonth(month: string | null | undefined) {
  const match = month?.match(/^(\d{4})-(\d{2})$/);
  return match ? startOfWeek(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1)) : null;
}

export function getCommissionScheduleWeek(commission: Pick<Commission, "scheduleWeekStart" | "queueMonth">) { return commission.scheduleWeekStart ?? weekStartFromLegacyMonth(commission.queueMonth); }

/** 以週次週一歸屬排單月份，與介面上的「X月第一週」標示一致。 */
export function getCommissionScheduleMonth(commission: Pick<Commission, "scheduleWeekStart" | "queueMonth"> & Partial<Pick<Commission, "queueMonthManual">>) {
  if ((commission.queueMonthManual ?? false) && /^\d{4}-\d{2}$/.test(commission.queueMonth ?? "")) return commission.queueMonth;
  return getScheduleMonthFromWeek(commission.scheduleWeekStart, commission.queueMonth);
}

/** 依週次週一的月份取得 YYYY-MM；缺少週次時退回原本的月份值。 */
export function getScheduleMonthFromWeek(scheduleWeekStart: number | null | undefined, fallback = "") {
  if (!scheduleWeekStart) return fallback || "unplanned";
  const week = startOfWeek(scheduleWeekStart);
  const anchor = new Date(week);
  return `${anchor.getUTCFullYear()}-${String(anchor.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** 先依一般／預約、月份、手動月內順序排序，未指定順序才依週次與建立時間排列。 */
export function sortCommissionsForSchedule(items: Commission[]) {
  return [...items].sort((a, b) => {
    const reservationCompare = Number((a.scheduleType ?? "queued") === "reservation") - Number((b.scheduleType ?? "queued") === "reservation");
    if (reservationCompare !== 0) return reservationCompare;
    const monthCompare = getCommissionScheduleMonth(a).localeCompare(getCommissionScheduleMonth(b));
    if (monthCompare !== 0) return monthCompare;
    const positionCompare = (a.queuePosition || Number.MAX_SAFE_INTEGER) - (b.queuePosition || Number.MAX_SAFE_INTEGER);
    if (positionCompare !== 0) return positionCompare;
    const weekCompare = (getCommissionScheduleWeek(a) ?? Number.MAX_SAFE_INTEGER) - (getCommissionScheduleWeek(b) ?? Number.MAX_SAFE_INTEGER);
    if (weekCompare !== 0) return weekCompare;
    return a.createdAt - b.createdAt;
  });
}

/** 僅分組一般排單；預約單由呼叫端獨立處理。 */
export function groupQueuedCommissionsByMonth(items: Commission[]) {
  return items.filter((item) => item.status !== "archived" && !item.isRush && item.scheduleType !== "reservation").reduce<Record<string, Commission[]>>((groups, item) => {
    const month = getCommissionScheduleMonth(item);
    groups[month] = [...(groups[month] ?? []), item];
    return groups;
  }, {});
}

export function getLastQueuedWeek(commissions: (Pick<Commission, "scheduleWeekStart" | "queueMonth" | "scheduleType"> & Partial<Pick<Commission, "status" | "isRush">>)[]) {
  const weeks = commissions.filter((commission) => commission.status !== "archived" && !commission.isRush && (commission.scheduleType ?? "queued") === "queued").map(getCommissionScheduleWeek).filter((week): week is number => week !== null);
  return weeks.length ? Math.max(...weeks) : null;
}

export function getDefaultScheduleWeekStart(commissions: (Pick<Commission, "scheduleWeekStart" | "queueMonth" | "scheduleType"> & Partial<Pick<Commission, "isRush">>)[], now = Date.now()) {
  return addWeeks(getLastQueuedWeek(commissions) ?? startOfWeek(now), 2);
}

/** 當一般排單已抵達預約前一週，該預約即自動列入一般排單。 */
export function shouldConvertReservation(commission: Pick<Commission, "scheduleType" | "scheduleWeekStart" | "queueMonth"> & Partial<Pick<Commission, "status">>, lastQueuedWeek: number | null) {
  const reservationWeek = getCommissionScheduleWeek(commission);
  return commission.status !== "archived" && commission.scheduleType === "reservation" && reservationWeek !== null && lastQueuedWeek !== null && reservationWeek <= addWeeks(lastQueuedWeek, 1);
}

/** 由指定交稿日與最後一般排單週次推導加急層級。 */
export function autoDetectRushLevel(dueDate: number | null, lastQueuedWeek: number | null, now = Date.now()): RushLevel | null {
  if (!dueDate) return null;
  const today = new Date(now); today.setUTCHours(0, 0, 0, 0);
  const due = new Date(dueDate); due.setUTCHours(0, 0, 0, 0);
  const daysUntilDue = Math.round((due.getTime() - today.getTime()) / DAY_MS);
  if (daysUntilDue <= 0) return "極限加急";
  if (daysUntilDue <= 7) return "高度加急";
  if (daysUntilDue <= 30) return "中度加急";
  const finalQueuedDay = lastQueuedWeek === null ? null : addWeeks(lastQueuedWeek, 1) - DAY_MS;
  return finalQueuedDay !== null && due.getTime() <= finalQueuedDay ? "一般加急" : null;
}

/** 依加急申請日判定並固定保存急件層級；一般欄位編輯不應呼叫此函式。 */
export function applyRushDecision(commission: Commission, lastQueuedWeek: number | null, rushRequestedAt = commission.rushRequestedAt ?? Date.now()) {
  const rushLevel = autoDetectRushLevel(commission.dueDate, lastQueuedWeek, rushRequestedAt);
  return { ...commission, rushRequestedAt, isRush: Boolean(rushLevel), rushLevel: rushLevel ?? commission.rushLevel };
}

/** 計算兩個 UTC 日期間（含首尾）的週一至週五天數。 */
export function countWorkdays(startDate: number, endDate: number) {
  const start = new Date(startDate); const end = new Date(endDate);
  start.setUTCHours(0, 0, 0, 0); end.setUTCHours(0, 0, 0, 0);
  if (end.getTime() < start.getTime()) return 0;
  let count = 0;
  for (let cursor = start.getTime(); cursor <= end.getTime(); cursor += DAY_MS) {
    const weekday = new Date(cursor).getUTCDay();
    if (weekday !== 0 && weekday !== 6) count += 1;
  }
  return count;
}

export function createArtworkItem(overrides: Partial<ArtworkItem> = {}): ArtworkItem {
  return { id: crypto.randomUUID?.() ?? `art-${Date.now()}-${Math.random().toString(36).slice(2)}`, characterCount: 1, artScope: "大頭", finishLevel: "一般上色", qSize: null, note: "", ...overrides };
}

export const createBlankCommission = (): Commission => {
  const now = Date.now();
  return {
    id: "", orderCode: "", clientName: "", contactChannel: "Facebook", contactHandle: "", queueMonth: new Date().toISOString().slice(0, 7), queueMonthManual: false, queuePosition: 0, scheduleWeekStart: null, scheduleType: "queued", estimatedWorkdays: null,
    characterCount: 1, artScopes: [], customArtScope: "", finishLevels: [], artworkItems: [], hasBackground: false, backgroundNote: "", requirements: "", characterSettingNote: "", poseNote: "", costumeDesignNote: "", accessoryNote: "",
    isRush: false, rushLevel: "一般加急", licenses: [], rushFee: null, rushMultiplier: null, deliveryPreference: "unspecified", dueDate: null, rushRequestedAt: null, privacyMode: "open", privacyUntil: null,
    basePriceMin: null, basePriceMax: null, rawBasePrice: null, basePriceText: "", depositAmount: null, depositText: "", finalPrice: null, finalPriceText: "", balanceAmount: null, estimatedPrice: null, additionalAmount: null, additionalQuoteAmount: null, totalAmount: null,
    depositState: "unpaid", balanceState: "unpaid", additionalState: "unrecorded", depositPaidAt: null, balancePaidAt: null, additionalPaidAt: null, paymentMethod: "", paymentNote: "", status: "inquiry", statusHistory: [{ status: "inquiry", at: now }], sketchSentAt: null, sketchConfirmedAt: null, revisionNote: "", completedAt: null, archivedAt: null, archivedFromStatus: null,
    clientPortal: { enabled: false, accessTokenHash: null, expiresAt: null, referenceFiles: [] }, shareEnabled: false, shareTokenHash: null, shareExpiresAt: null, sourceNote: "", createdAt: now, updatedAt: now,
  };
};

function initialRecord(index: number, queueMonth: string, clientName: string, content: string, finish: string, price: string, sourceNote = ""): Commission {
  const now = Date.now() - (30 - index) * 60_000;
  const [depositRaw = "", finalRaw = ""] = price.split("/");
  const parseNumeric = (value: string) => Number(value.match(/\d+(?:\.\d+)?/)?.[0] ?? "") || null;
  const depositAmount = price.includes("/") ? parseNumeric(depositRaw) : null;
  const finalPrice = price.includes("/") && /^\d+[+↓]?$/.test(finalRaw) ? parseNumeric(finalRaw) : null;
  return { ...createBlankCommission(), id: `seed-${queueMonth}-${index}`, orderCode: `${queueMonth.replace("-", "")}-${String(index + 1).padStart(2, "0")}`, clientName, contactChannel: "其他", queueMonth, queueMonthManual: true, queuePosition: index + 1, scheduleWeekStart: weekStartFromLegacyMonth(queueMonth), scheduleType: "queued", characterCount: content.includes("雙人") ? 2 : 1, artScopes: [content], finishLevels: [finish], basePriceText: price.includes("/") ? "" : price, depositAmount, depositText: depositRaw, finalPrice, finalPriceText: finalRaw, balanceAmount: finalPrice !== null && depositAmount !== null ? Math.max(finalPrice - depositAmount, 0) : null, depositState: "unrecorded", balanceState: "unrecorded", status: "queued", statusHistory: [{ status: "queued", at: now, note: "由既有排單紀錄匯入；付款與工作進度待補登。" }], sourceNote: [sourceNote, `原始紀錄：${content}（${finish}）${price}`].filter(Boolean).join(" · "), createdAt: now, updatedAt: now };
}

export const initialCommissions: Commission[] = [
  initialRecord(0, "2026-08", "辣椒", "半身", "鋪色", "5200", "8/16"), initialRecord(1, "2026-08", "Tiffany Su", "雙人水族", "一般上色", "5600"), initialRecord(2, "2026-08", "けい", "雙人大頭", "一般上色", "800/1600+"), initialRecord(3, "2026-08", "洛初終", "雙人胸像", "重點色", "900/1800+"), initialRecord(4, "2026-08", "檸檬", "雙人", "塗鴉", "2000/4-5000"), initialRecord(5, "2026-08", "99oo", "胸像＋服設", "重點色", "400/1500↓"), initialRecord(6, "2026-08", "墨蝶", "雙人", "塗鴉", "2000/3500-4500"), initialRecord(7, "2026-08", "崔塵", "未定", "精緻", "1500/?"), initialRecord(8, "2026-09", "歐津恩", "全身", "寫實", "6500/?"), initialRecord(9, "2026-09", "cho.o_min", "小卡", "一般上色", "700/1400+"), initialRecord(10, "2026-09", "洛初終", "雙人服設", "一般上色", "6200/12400+"), initialRecord(11, "2026-09", "Hong Chiang", "立繪、胸像", "塗鴉、一般上色", "1300/2600+"), initialRecord(12, "2026-09", "墨弦", "胸像", "一般上色", "500/1000+"), initialRecord(13, "2026-09", "何霖", "雙人", "重點色", "1000/2000+"),
];

export function monthLabel(month: string) { const [year, rawMonth] = month.split("-"); return year ? `${year} 年 ${Number(rawMonth)} 月` : "未排定月份"; }
export function formatCurrency(value: number | null | undefined) { return value === null || value === undefined || Number.isNaN(value) ? "—" : new Intl.NumberFormat("zh-TW", { maximumFractionDigits: 0 }).format(value); }
export type PendingPaymentKind = "deposit" | "balance";
export type PendingPaymentEntry = { kind: PendingPaymentKind; amount: number };
export type PendingPaymentCommission = { commission: Commission; entries: PendingPaymentEntry[]; totalAmount: number };

/** 僅彙整等待訂金與等待尾款階段的未收款項；封存案件不列入，急件與交稿日在前者優先。 */
export function getPendingPaymentCommissions(items: Commission[]) {
  return items.filter((commission) => ["awaiting_deposit", "awaiting_balance"].includes(commission.status)).map<PendingPaymentCommission | null>((commission) => {
    const entries: PendingPaymentEntry[] = [];
    if (commission.status === "awaiting_deposit" && commission.depositState !== "paid" && (commission.depositAmount ?? 0) > 0) entries.push({ kind: "deposit", amount: commission.depositAmount ?? 0 });
    if (commission.status === "awaiting_balance" && commission.balanceState !== "paid" && (commission.balanceAmount ?? 0) > 0) entries.push({ kind: "balance", amount: commission.balanceAmount ?? 0 });
    return entries.length ? { commission, entries, totalAmount: entries.reduce((total, entry) => total + entry.amount, 0) } : null;
  }).filter((item): item is PendingPaymentCommission => item !== null).sort((a, b) => Number(b.commission.isRush) - Number(a.commission.isRush) || (a.commission.dueDate ?? Number.MAX_SAFE_INTEGER) - (b.commission.dueDate ?? Number.MAX_SAFE_INTEGER) || a.commission.createdAt - b.commission.createdAt);
}
const roundCurrency = (value: number) => Math.round(value);

export function getArtworkItems(commission: Commission): ArtworkItem[] {
  if (commission.artworkItems?.length) return commission.artworkItems.map((item) => ({ ...item, finishLevel: normalizeFinishLevel(item.finishLevel) }));
  return [];
}

export function describeArtworkItems(commission: Commission) {
  const items = getArtworkItems(commission);
  if (!items.length) return `${commission.characterCount} 人 · ${commission.artScopes?.join("、") || "未填寫範圍"}${commission.finishLevels?.length ? ` · ${commission.finishLevels.join("、")}` : ""}`;
  return items.map((item) => item.artScope === "Q版" ? `${item.characterCount} 人 Q版 · ${item.qSize ?? "未選規格"}` : `${item.characterCount} 人 ${item.artScope} · ${item.finishLevel}`).join(" ／ ");
}

export function getAvailableQSizes(settings: StudioSettings) { return qSizeOptions.filter((variant) => (settings.qVariantPrices?.[variant] ?? null) !== null); }
export function isPricedCombination(settings: StudioSettings, scope: ArtScope, finish: FinishLevel) { return scope !== "Q版" && (settings.combinationPrices[scope]?.[finish] ?? null) !== null; }
export function getAvailableScopes(settings: StudioSettings) {
  const standardScopes = artScopeOptions.filter((scope) => scope !== "Q版" && finishLevelOptions.some((finish) => isPricedCombination(settings, scope, finish)));
  return getAvailableQSizes(settings).length ? [...standardScopes, "Q版"] : standardScopes;
}
export function getAvailableFinishes(settings: StudioSettings, scope: ArtScope) { return scope === "Q版" ? [] : finishLevelOptions.filter((finish) => isPricedCombination(settings, scope, finish)); }

export function getSelectedMultiplierRange(settings: StudioSettings, commission: Pick<Commission, "isRush" | "rushLevel" | "licenses">): MultiplierRange {
  const candidates: MultiplierRange[] = [{ min: 1, max: 1 }];
  if (commission.isRush) candidates.push(settings.rushMultiplierRanges[commission.rushLevel] ?? { min: 1, max: 1 });
  (commission.licenses ?? []).forEach((license) => candidates.push(settings.licenseMultiplierRanges[license] ?? { min: 1, max: 1 }));
  return [...candidates].sort((a, b) => b.max - a.max || b.min - a.min)[0];
}

export function getDefaultMultiplier(settings: StudioSettings, commission: Pick<Commission, "isRush" | "rushLevel" | "licenses">) { return getSelectedMultiplierRange(settings, commission).min; }
export function getMaximumMultiplier(settings: StudioSettings, commission: Pick<Commission, "isRush" | "rushLevel" | "licenses">) { return getSelectedMultiplierRange(settings, commission).max; }

export function calculateCommissionPricing(settings: StudioSettings, commission: Commission) {
  const items = getArtworkItems(commission);
  const calculatedBase = items.reduce((total, item) => {
    const unitPrice = item.artScope === "Q版" ? (settings.qVariantPrices?.[item.qSize ?? "2頭身"] ?? 0) : (settings.combinationPrices[item.artScope]?.[item.finishLevel] ?? 0);
    return total + unitPrice * Math.max(1, item.characterCount || 1);
  }, 0);
  const range = getSelectedMultiplierRange(settings, commission);
  const multiplier = Math.min(range.max, Math.max(range.min, commission.rushMultiplier ?? range.min));
  const fallbackRawBase = commission.rawBasePrice ?? (!items.length && commission.basePriceMin !== null ? commission.basePriceMin / Math.max(commission.rushMultiplier ?? 1, 1) : 0);
  const rawBasePrice = calculatedBase || fallbackRawBase;
  const basePrice = roundCurrency(rawBasePrice);
  const quote = roundCurrency((commission.estimatedPrice ?? 0) * multiplier);
  const additionalQuote = roundCurrency((commission.additionalAmount ?? 0) * multiplier);
  const total = roundCurrency(quote + additionalQuote);
  const deposit = roundCurrency(quote / 2);
  const balance = roundCurrency(Math.max(total - deposit, 0));
  return { rawBasePrice, basePrice, deposit, defaultMultiplier: range.min, maxMultiplier: range.max, multiplier, quote, balance, additionalQuote, total };
}

export function applyAutomaticPricing(settings: StudioSettings, commission: Commission): Commission {
  const pricing = calculateCommissionPricing(settings, commission);
  return { ...commission, rawBasePrice: pricing.rawBasePrice, rushMultiplier: pricing.multiplier, basePriceMin: pricing.basePrice, basePriceMax: pricing.basePrice, basePriceText: String(pricing.basePrice), depositAmount: pricing.deposit, depositText: String(pricing.deposit), finalPrice: pricing.quote, finalPriceText: String(pricing.quote), balanceAmount: pricing.balance, additionalQuoteAmount: pricing.additionalQuote, totalAmount: pricing.total };
}

export function getDeliveryTier(dueDate: number | null, now = Date.now()) {
  if (!dueDate) return "不指定";
  const today = new Date(now); today.setUTCHours(0, 0, 0, 0);
  const due = new Date(dueDate); due.setUTCHours(0, 0, 0, 0);
  const days = Math.round((due.getTime() - today.getTime()) / DAY_MS);
  if (days <= 0) return "當天";
  if (days <= 7) return "一週內";
  if (days <= 30) return "一個月內";
  return "排單最後日期內";
}

export function isPrivacyReminderDue(commission: Pick<Commission, "privacyMode" | "privacyUntil">, now = Date.now()) {
  return commission.privacyMode === "until" && Boolean(commission.privacyUntil && commission.privacyUntil <= now);
}

export function prioritizeRecentCommissions(items: Commission[], now = Date.now()) {
  const activeItems = items.filter((item) => item.status !== "archived");
  const lastQueuedWeek = getLastQueuedWeek(activeItems);
  const urgent = (commission: Commission) => commission.scheduleType !== "reservation" && (commission.isRush || Boolean(autoDetectRushLevel(commission.dueDate, lastQueuedWeek, now)));
  return [...activeItems].sort((a, b) => Number(urgent(b)) - Number(urgent(a)) || (a.dueDate ?? Number.MAX_SAFE_INTEGER) - (b.dueDate ?? Number.MAX_SAFE_INTEGER) || (getCommissionScheduleWeek(a) ?? Number.MAX_SAFE_INTEGER) - (getCommissionScheduleWeek(b) ?? Number.MAX_SAFE_INTEGER) || a.createdAt - b.createdAt);
}

export function enableRushWithDefault(commission: Commission) {
  return { ...commission, isRush: true, rushLevel: rushLevelOptions[0] };
}

export function getQueuePositionShifts(items: Commission[], month: string, position: number, excludedId?: string) { if (!month || position < 1) return []; return items.filter((item) => item.id !== excludedId && item.queueMonth === month && item.queuePosition >= position).sort((a, b) => b.queuePosition - a.queuePosition || b.createdAt - a.createdAt).map((item) => ({ id: item.id, queuePosition: item.queuePosition + 1 })); }
export function displayPrice(commission: Commission) { return commission.depositText || commission.finalPriceText ? `${commission.depositText || formatCurrency(commission.depositAmount)}/${commission.finalPriceText || formatCurrency(commission.finalPrice)}` : commission.basePriceText || formatCurrency(commission.basePriceMin); }
export function formatDateTime(value: number | null | undefined) { return !value ? "尚未記錄" : new Intl.DateTimeFormat("zh-TW", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(value); }
export function withStatusTransition(commission: Commission, nextStatus: CommissionStatus, note?: string, at = Date.now()) { return { ...commission, status: nextStatus, statusHistory: [...(commission.statusHistory ?? []), { status: nextStatus, at, ...(note ? { note } : {}) }], completedAt: nextStatus === "completed" ? at : nextStatus === "archived" ? commission.completedAt : null, archivedAt: nextStatus === "archived" ? at : null, archivedFromStatus: nextStatus === "archived" ? (commission.status === "archived" ? commission.archivedFromStatus : commission.status) : null, updatedAt: at }; }
export function archiveCommission(commission: Commission, note = "寄墨主未回覆，暫時封畫入卷以留存紀錄。", at = Date.now()) { return commission.status === "archived" ? commission : withStatusTransition(commission, "archived", note, at); }
export function restoreArchivedCommission(commission: Commission, note = "重新啟用封存案件。", at = Date.now()) { if (commission.status !== "archived") return commission; return withStatusTransition({ ...commission, archivedAt: null, archivedFromStatus: null }, commission.archivedFromStatus ?? "inquiry", note, at); }
export function filterArchivedCommissions(items: Commission[], query = "", stage: "all" | Exclude<CommissionStatus, "archived"> = "all") {
  const keyword = query.trim().toLowerCase();
  return items.filter((commission) => {
    const matchesKeyword = !keyword || [commission.clientName, commission.orderCode, commission.contactHandle, commission.requirements].join(" ").toLowerCase().includes(keyword);
    const matchesStage = stage === "all" || commission.archivedFromStatus === stage;
    return commission.status === "archived" && matchesKeyword && matchesStage;
  }).sort((a, b) => (b.archivedAt ?? b.updatedAt) - (a.archivedAt ?? a.updatedAt));
}
export function groupCommissionCollections(items: Commission[]) {
  const active = items.filter((commission) => commission.status !== "archived");
  return {
    queued: active.filter((commission) => commission.status !== "completed" && commission.scheduleType !== "reservation"),
    reservations: active.filter((commission) => commission.status !== "completed" && commission.scheduleType === "reservation"),
    completed: active.filter((commission) => commission.status === "completed"),
  };
}
