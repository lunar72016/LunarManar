// 委託單（#/client）多語言文案：只翻顯示文字，送出到後台的欄位值維持中文原值。
import type { PortfolioLang } from "./portfolioI18n";

export const LANG_STORAGE_KEY = "portfolio-lang";

export interface ClientTexts {
  brand: string; backHome: string; heroTitle: string; heroSub: string;
  portfolioLink: string; tabSubmit: string; tabProgress: string;
  formTitle: string; formSub: string; signOut: string; googleFill: string; googleUse: string;
  name: string; contactChannel: string; email: string; handle: string;
  itemsTitle: string; itemsSub: string; addItem: string; pricingNotReady: string;
  estimate: string; estimateNote: (m: string) => string; rateNote: string;
  scheduleTitle: string; queued: string; queuedDetail: (week: string | null) => string;
  reservation: string; reservationDetail: string; rush: string; rushDetail: string;
  reservationDate: string; rushDate: string; rights: string;
  license: Record<string, string>; privacy: string; privacyOpen: string; privacyPermanent: string; privacyUntilOpt: string; privacyUntil: string;
  referenceUrls: string; referencePlaceholder: string;
  confirmTitle: string; confirmBody: string; sessionNote: string;
  sending: string; send: string; required: string;
  dialogTitle: string; dialogBody: string; codeLabel: string; copied: string; copyCode: string; saved: string;
  itemTitle: (n: number) => string; removeItem: string; characters: string; scope: string; qSize: string; finish: string; note: string; noOptions: string;
  progressTitle: string; progressSub: string; codePrompt: string; searching: string; viewProgress: string;
  emptyProgress: string; pendingBadge: string; pendingTitle: string; pendingBody: (name: string) => string; sentDate: string;
  commissionOf: (name: string) => string; rushBadge: string; reservationBadge: string;
  viewDetails: string; hideDetails: string; itemsLabel: string; itemsPending: string;
  commissionDate: string; estimateLabel: string; estimateRef: string; deposit: string; balance: string; total: string;
  paymentHidden: string; progressLabel: string; currentStatus: (s: string) => string;
  paid: string; unpaid: string; unrecorded: string;
  scheduleWeek: string; dueDate: string; weekNotSet: string; weekLabel: (month: number, week: number) => string;
  waitingConfirm: string; afterConfirm: string; orderDelivered: string;
  errRequired: string; errRushDate: string; errTerms: string; errFirebase: string; errCode: string;
  errNotFound: string; errCodeLookup: string; errGeneric: string; errAuthNotEnabled: string; errDbRules: string;
  valueLabels: Record<string, string>;
  statusLabels: Record<string, string>;
  nextSteps: Record<string, string>;
}

const valueLabelsZh: Record<string, string> = {};
const statusZh: Record<string, string> = {
  inquiry: "詢問中", confirmed: "已確認", awaiting_deposit: "等待訂金", queued: "排單中",
  sketching: "草稿製作", sketch_confirmed: "草稿確認", awaiting_balance: "等待尾款",
  finalizing: "完稿製作", completed: "完稿", archived: "已封存",
};
const nextZh: Record<string, string> = {
  inquiry: "繪師正在閱讀委託內容，稍後會與您確認細節。",
  confirmed: "案件內容已確認，請依繪師指示完成下一步。",
  awaiting_deposit: "請依繪師提供的資訊完成訂金；確認收款後會排入作畫流程。",
  queued: "案件已列入排程，繪師會依序開始作畫。",
  sketching: "繪師正在製作草稿，完成後會與您聯絡確認。",
  sketch_confirmed: "草稿確認中，繪師會依確認內容安排後續作業。",
  awaiting_balance: "草稿內容已確認，請依繪師提供的資訊完成尾款。",
  finalizing: "繪師正在完成作品，請耐心等候交稿通知。",
  completed: "作品已完成，請依繪師說明確認交稿安排。",
  archived: "此案件目前已封存；如有需要請直接聯繫繪師。",
};

const zh: ClientTexts = {
  brand: "繪月錄 · 寄墨主入口", backHome: "重臨畫案",
  heroTitle: "把委託內容，交給月光妥善收錄。",
  heroSub: "您可先填寫墨諾函箋，並隨時以 Google 帳號或專屬驗證碼查看自己的畫約進度。",
  portfolioLink: "作品集與委託須知", tabSubmit: "懸榜昭繪", tabProgress: "檢視遞臻",
  formTitle: "懸榜昭繪", formSub: "請填寫作畫項目與設定稿網址；繪師將啟讀墨諾函箋並與您確認細節。",
  signOut: "登出", googleFill: "以 Google 帳號填寫", googleUse: "使用 Google 帳號",
  name: "寄墨主姓名 *", contactChannel: "聯絡管道", email: "電子郵件 *", handle: "帳號／聯絡方式",
  itemsTitle: "作畫項目 *", itemsSub: "一張畫可填多個項目；底價會依每項人物數量、範圍與精緻度加總。",
  addItem: "增加項目",
  pricingNotReady: "預估底價直接同步自丹青設案；目前尚未讀到已定價項目。繪師登入一次後會自動同步，無需另行填寫公開價目。",
  estimate: "預估底價", estimateNote: (m) => `已按目前倍率 ×${m} 試算；最終報價以繪師確認內容為準。`,
  rateNote: "",
  scheduleTitle: "期限、加急與權利", queued: "排單",
  queuedDetail: (w) => (w ? `將排至${w}後。` : "將排至繪師目前排單週次後。"),
  reservation: "預約", reservationDetail: "排單日期靠近時會通知。",
  rush: "加急", rushDetail: "開放加急時可使用。",
  reservationDate: "希望預約日期（可不填）", rushDate: "加急交稿日 *", rights: "權利選項",
  license: { commercial: "商用", promotion: "宣傳", buyout: "買斷" },
  privacy: "公開設定", privacyOpen: "可公開", privacyPermanent: "永久不可公開", privacyUntilOpt: "指定日期前不可公開", privacyUntil: "不可公開至",
  referenceUrls: "設定稿／參考資料雲端網址",
  referencePlaceholder: "可貼上 Google Drive、Dropbox、雲端相簿等網址；多個網址可分行填寫。",
  confirmTitle: "送出前確認 *",
  confirmBody: "我已閱讀作品集與委託須知，並理解上述預估底價僅依目前項目與倍率試算；最終總價仍會依人物設定、構圖、背景、細節、期限與權利需求，由繪師確認後調整。",
  sessionNote: "未使用 Google 帳號時，系統會建立受限工作階段並提供對契符節；請妥善保存。",
  sending: "寄出中…", send: "寄出墨諾函箋", required: "必填",
  dialogTitle: "墨諾函箋已送達", dialogBody: "您的委託內容已妥善收錄。請先複製並保存對契符節，日後可用它檢視遞臻。",
  codeLabel: "對契符節", copied: "已複製對契符節", copyCode: "複製對契符節", saved: "我已保存",
  itemTitle: (n) => `作畫項目 ${["", "壹", "貳", "參", "肆", "伍", "陸", "柒", "捌", "玖"][n] ?? n}`,
  removeItem: "移除此項", characters: "人物數量", scope: "繪製範圍", qSize: "Q版規格", finish: "精緻度", note: "備註",
  noOptions: "尚未讀到可公開的已定價組合；請稍後再試，或請繪師登入一次同步丹青設案。",
  progressTitle: "畫約遞臻", progressSub: "此頁顯示繪師公開給寄墨主的畫約、款項與作畫進度。",
  codePrompt: "沒有 Google 帳號？輸入對契符節", searching: "查詢中…", viewProgress: "檢視遞臻",
  emptyProgress: "尚未找到已公開的畫約。若您剛寄出墨諾函箋，請等候繪師確認；也可使用繪師提供的對契符節檢視遞臻。",
  pendingBadge: "墨諾函箋已送達", pendingTitle: "正待繪師啟函",
  pendingBody: (name) => `${name ? `${name}，您的委託已妥善收錄。` : "您的委託已妥善收錄。"}繪師確認並建立畫約後，此處會自動更新；目前無須再次送件。`,
  sentDate: "寄出日期",
  commissionOf: (name) => `${name} 的畫約`, rushBadge: "飛墨急案", reservationBadge: "先寄墨諾",
  viewDetails: "檢視內容", hideDetails: "收起內容", itemsLabel: "作畫項目", itemsPending: "繪師確認後提供。",
  commissionDate: "委託日", estimateLabel: "預估底價", estimateRef: "僅供參考，將依確認需求調整。",
  deposit: "訂金", balance: "尾款", total: "總額",
  paymentHidden: "款項資訊已依畫約階段收起；如需確認，請聯繫繪師。",
  progressLabel: "進度", currentStatus: (s) => `目前為 ${s}`,
  paid: "已繳", unpaid: "待繳", unrecorded: "待繪師補登",
  scheduleWeek: "排程週次", dueDate: "交稿期限", weekNotSet: "尚未排定週次",
  weekLabel: (m, w) => `${m}月第${["一", "二", "三", "四", "五", "六"][w - 1] ?? w}週`,
  waitingConfirm: "等待繪師確認", afterConfirm: "繪師確認後提供", orderDelivered: "委託函已送達",
  errRequired: "請填寫寄墨主姓名、電子郵件與至少一項作畫項目後再送出。",
  errRushDate: "選擇加急時，請填寫加急交稿日以判定對應倍率。",
  errTerms: "請先閱讀委託須知，並確認預估底價僅供參考後再寄出墨諾函箋。",
  errFirebase: "Firebase 尚未設定完成。", errCode: "請輸入完整的專屬驗證碼。",
  errNotFound: "尚未查得可檢視的畫約。若您剛寄出墨諾函箋，代表繪師尚在啟函，無須重複寄送；請稍候再查或聯繫繪師核對對契符節。",
  errCodeLookup: "暫時無法開啟這份畫約。若您剛寄出墨諾函箋，繪師尚在啟函，請稍候再查；若等待後仍無法顯示，請聯繫繪師核對對契符節。",
  errGeneric: "目前無法完成操作，請確認網路後再試。",
  errAuthNotEnabled: "此登入方式尚未啟用。請通知繪師於 Firebase Authentication 開啟 Google 或 Anonymous Provider。",
  errDbRules: "資料庫尚未套用寄墨主入口規則，請通知繪師在 Firebase Console 發布最新版 firestore.rules 後再試。",
  valueLabels: valueLabelsZh, statusLabels: statusZh, nextSteps: nextZh,
};

const en: ClientTexts = {
  ...zh,
  brand: "Ling · Commission Portal", backHome: "Back to Studio",
  heroTitle: "Leave your commission details in good hands.",
  heroSub: "Fill out the commission form, and check your progress anytime with your Google account or access code.",
  portfolioLink: "Portfolio & Terms", tabSubmit: "Commission Form", tabProgress: "Check Progress",
  formTitle: "Commission Form", formSub: "Add your artwork items and reference links; I'll review your request and confirm the details with you.",
  signOut: "Sign out", googleFill: "Fill in with Google", googleUse: "Use Google account",
  name: "Your name *", contactChannel: "Contact via", email: "Email *", handle: "Account / contact handle",
  itemsTitle: "Artwork items *", itemsSub: "One artwork can include multiple items; the base price adds up by character count, scope, and finish level.",
  addItem: "Add item",
  pricingNotReady: "Estimated prices sync from the artist's pricing settings; no priced items are loaded yet. They will sync automatically after the artist signs in once.",
  estimate: "Estimated base price", estimateNote: (m) => `Calculated at the current ×${m} multiplier; the final quote is confirmed by the artist.`,
  rateNote: "Converted amount is an estimate at today's rate; payment is charged in NT$.",
  scheduleTitle: "Schedule, Rush & Rights", queued: "Queue",
  queuedDetail: (w) => (w ? `Queued after ${w}.` : "Queued after the artist's current schedule."),
  reservation: "Reservation", reservationDetail: "You'll be notified as your slot approaches.",
  rush: "Rush", rushDetail: "Available when rush slots are open.",
  reservationDate: "Preferred reservation date (optional)", rushDate: "Rush deadline *", rights: "License options",
  license: { commercial: "Commercial", promotion: "Promotion", buyout: "Buyout" },
  privacy: "Posting permission", privacyOpen: "May post publicly", privacyPermanent: "Never post publicly", privacyUntilOpt: "Do not post before a date", privacyUntil: "Do not post until",
  referenceUrls: "Reference / character sheet links",
  referencePlaceholder: "Paste Google Drive, Dropbox, or cloud album links; one per line.",
  confirmTitle: "Before you send *",
  confirmBody: "I have read the portfolio and commission terms, and understand the estimated base price is only a calculation based on the current items and multiplier; the final total will be adjusted by the artist after confirming the character design, composition, background, details, deadline, and license needs.",
  sessionNote: "Without a Google account, a limited session and an access code will be created; please keep the code safe.",
  sending: "Sending…", send: "Send commission request", required: "Required",
  dialogTitle: "Request received", dialogBody: "Your commission details are safely recorded. Please copy and save your access code to check progress later.",
  codeLabel: "Access code", copied: "Access code copied", copyCode: "Copy access code", saved: "I've saved it",
  itemTitle: (n) => `Artwork item ${n}`, removeItem: "Remove", characters: "Characters", scope: "Scope", qSize: "Chibi size", finish: "Finish level", note: "Note",
  noOptions: "No publicly priced combinations are loaded yet; please try again later.",
  progressTitle: "Commission Progress", progressSub: "This page shows your commission, payment, and artwork progress shared by the artist.",
  codePrompt: "No Google account? Enter your access code", searching: "Searching…", viewProgress: "View progress",
  emptyProgress: "No published commission found yet. If you just sent your request, please wait for the artist to confirm; you can also use your access code to check progress.",
  pendingBadge: "Request received", pendingTitle: "Waiting for artist review",
  pendingBody: (name) => `${name ? `${name}, your request is safely recorded. ` : "Your request is safely recorded. "}This page will update automatically once the artist confirms and creates your commission; no need to send again.`,
  sentDate: "Sent on",
  commissionOf: (name) => `${name}'s commission`, rushBadge: "Rush", reservationBadge: "Reservation",
  viewDetails: "View details", hideDetails: "Hide details", itemsLabel: "Artwork items", itemsPending: "Provided after artist confirmation.",
  commissionDate: "Commission date", estimateLabel: "Estimated base price", estimateRef: "For reference only; adjusted after confirming requirements.",
  deposit: "Deposit", balance: "Balance", total: "Total",
  paymentHidden: "Payment details are hidden at this stage; please contact the artist if needed.",
  progressLabel: "Progress", currentStatus: (s) => `Currently: ${s}`,
  paid: "Paid", unpaid: "Unpaid", unrecorded: "To be recorded",
  scheduleWeek: "Scheduled week", dueDate: "Deadline", weekNotSet: "Week not scheduled yet",
  weekLabel: (m, w) => `Week ${w} of month ${m}`,
  waitingConfirm: "Waiting for artist confirmation", afterConfirm: "Provided after confirmation", orderDelivered: "Request received",
  errRequired: "Please fill in your name, email, and at least one artwork item before sending.",
  errRushDate: "For rush orders, please enter the rush deadline to determine the multiplier.",
  errTerms: "Please read the commission terms and confirm the estimate is for reference only before sending.",
  errFirebase: "Firebase is not set up yet.", errCode: "Please enter the complete access code.",
  errNotFound: "No viewable commission found yet. If you just sent your request, the artist is still reviewing it — please wait and check again, or contact the artist to verify your access code.",
  errCodeLookup: "This commission can't be opened right now. If you just sent your request, please wait and try again; if it still doesn't show, contact the artist to verify your access code.",
  errGeneric: "Something went wrong. Please check your connection and try again.",
  errAuthNotEnabled: "This sign-in method is not enabled yet. Please ask the artist to enable Google or Anonymous sign-in in Firebase Authentication.",
  errDbRules: "The database rules are not applied yet. Please ask the artist to publish the latest firestore.rules in Firebase Console and try again.",
  valueLabels: {
    "大頭": "Headshot", "胸像": "Bust-up", "半身": "Half-body", "全身": "Full-body", "服設": "Costume design",
    "特寫-眼睛": "Eye close-up", "特寫-手": "Hand close-up", "Q版": "Chibi",
    "塗鴉": "Color sketch", "鋪色": "Flat color base", "重點色": "Accent color", "一般上色": "Standard coloring",
    "精緻": "Detailed", "寫實": "Realistic painterly", "線稿": "Line art",
    "表情貼": "Emote sticker", "2頭身": "2-head", "2.5頭身": "2.5-head",
    "電子郵件": "Email", "其他": "Other", "人": "character(s)", "未選規格": "size not selected",
  },
  statusLabels: {
    inquiry: "Inquiry", confirmed: "Confirmed", awaiting_deposit: "Awaiting deposit", queued: "In queue",
    sketching: "Sketching", sketch_confirmed: "Sketch review", awaiting_balance: "Awaiting balance",
    finalizing: "Finalizing", completed: "Completed", archived: "Archived",
  },
  nextSteps: {
    inquiry: "The artist is reading your request and will confirm the details with you soon.",
    confirmed: "Your commission is confirmed; please follow the artist's instructions for the next step.",
    awaiting_deposit: "Please complete the deposit as instructed; your slot enters the workflow once payment is confirmed.",
    queued: "Your commission is in the schedule; the artist will start in order.",
    sketching: "The artist is working on the sketch and will contact you for review when ready.",
    sketch_confirmed: "The sketch is under review; next steps will be arranged based on the confirmed sketch.",
    awaiting_balance: "The sketch is confirmed; please complete the remaining balance as instructed.",
    finalizing: "The artist is finishing your artwork; please wait for the delivery notice.",
    completed: "Your artwork is complete; please follow the artist's delivery instructions.",
    archived: "This commission is archived; please contact the artist if needed.",
  },
};

const ja: ClientTexts = {
  ...zh,
  brand: "Ling｜依頼窓口", backHome: "トップへ戻る",
  heroTitle: "依頼内容を、丁寧にお預かりします。",
  heroSub: "依頼フォームをご記入ください。Googleアカウントまたは専用コードで進捗を確認できます。",
  portfolioLink: "作品集・依頼について", tabSubmit: "依頼フォーム", tabProgress: "進捗確認",
  formTitle: "依頼フォーム", formSub: "作画項目と設定資料のURLをご記入ください。内容を確認し、詳細をご相談します。",
  signOut: "ログアウト", googleFill: "Googleアカウントで入力", googleUse: "Googleアカウントを使う",
  name: "お名前 *", contactChannel: "連絡方法", email: "メールアドレス *", handle: "アカウント／連絡先",
  itemsTitle: "作画項目 *", itemsSub: "1枚に複数項目を入れられます。基本料金は人数・範囲・仕上げレベルで加算されます。",
  addItem: "項目を追加",
  pricingNotReady: "見積もりは作者の料金設定と同期します。現在、価格設定済み項目を読み込めていません。作者が一度ログインすると自動で同期されます。",
  estimate: "見積もり基本料金", estimateNote: (m) => `現在の倍率 ×${m} で試算しています。最終金額は作者の確認後に確定します。`,
  rateNote: "換算額は本日のレートによる目安です。お支払いはNT$建てです。",
  scheduleTitle: "期限・特急・権利", queued: "順番待ち",
  queuedDetail: (w) => (w ? `${w}以降の順番になります。` : "作者の現在の順番待ち以降になります。"),
  reservation: "予約", reservationDetail: "順番が近づいたらお知らせします。",
  rush: "特急", rushDetail: "特急受付時に利用できます。",
  reservationDate: "希望予約日（任意）", rushDate: "特急納期 *", rights: "権利オプション",
  license: { commercial: "商用", promotion: "宣伝", buyout: "買い切り" },
  privacy: "公開設定", privacyOpen: "公開可", privacyPermanent: "永久に公開不可", privacyUntilOpt: "指定日まで公開不可", privacyUntil: "公開不可期限",
  referenceUrls: "設定資料／参考資料のURL",
  referencePlaceholder: "Google Drive、Dropbox、クラウドアルバムなどのURLを貼ってください。複数は改行で。",
  confirmTitle: "送信前の確認 *",
  confirmBody: "作品集と依頼についてを読み、上記の見積もり基本料金が現在の項目と倍率による試算であることを理解しています。最終金額はキャラクター設定、構図、背景、細部、期限、権利内容を確認のうえ、作者が調整します。",
  sessionNote: "Googleアカウントを使わない場合、制限付きセッションと専用コードが発行されます。大切に保管してください。",
  sending: "送信中…", send: "依頼を送信", required: "必須",
  dialogTitle: "依頼を受け付けました", dialogBody: "依頼内容を記録しました。専用コードをコピーして保管し、後で進捗確認にご利用ください。",
  codeLabel: "専用コード", copied: "専用コードをコピーしました", copyCode: "専用コードをコピー", saved: "保存しました",
  itemTitle: (n) => `作画項目 ${n}`, removeItem: "この項目を削除", characters: "人数", scope: "描画範囲", qSize: "ちびキャラ規格", finish: "仕上げレベル", note: "備考",
  noOptions: "公開価格の組み合わせを読み込めていません。しばらくしてからお試しください。",
  progressTitle: "進捗確認", progressSub: "作者が公開した依頼・お支払い・作画の進捗を表示します。",
  codePrompt: "Googleアカウントがない場合：専用コードを入力", searching: "検索中…", viewProgress: "進捗を見る",
  emptyProgress: "公開された依頼がまだ見つかりません。送信直後の場合は作者の確認をお待ちください。専用コードでも確認できます。",
  pendingBadge: "依頼を受け付けました", pendingTitle: "作者の確認待ち",
  pendingBody: (name) => `${name ? `${name}様、依頼を記録しました。` : "依頼を記録しました。"}作者が確認して依頼を作成すると自動で更新されます。再送信は不要です。`,
  sentDate: "送信日",
  commissionOf: (name) => `${name}様の依頼`, rushBadge: "特急", reservationBadge: "予約",
  viewDetails: "内容を見る", hideDetails: "内容を閉じる", itemsLabel: "作画項目", itemsPending: "作者の確認後に表示されます。",
  commissionDate: "依頼日", estimateLabel: "見積もり基本料金", estimateRef: "参考価格です。確認後に調整されます。",
  deposit: "前金", balance: "残金", total: "合計",
  paymentHidden: "お支払い情報は現在の段階では非表示です。必要な場合は作者へご連絡ください。",
  progressLabel: "進捗", currentStatus: (s) => `現在：${s}`,
  paid: "支払い済み", unpaid: "未払い", unrecorded: "記録待ち",
  scheduleWeek: "予定週", dueDate: "納期", weekNotSet: "週は未定です",
  weekLabel: (m, w) => `${m}月第${w}週`,
  waitingConfirm: "作者の確認待ち", afterConfirm: "確認後に表示", orderDelivered: "依頼を受け付けました",
  errRequired: "お名前、メールアドレス、作画項目を1つ以上入力してから送信してください。",
  errRushDate: "特急の場合は、倍率判定のため特急納期を入力してください。",
  errTerms: "依頼についてを読み、見積もりが参考価格であることを確認してから送信してください。",
  errFirebase: "Firebaseの設定が完了していません。", errCode: "専用コードをすべて入力してください。",
  errNotFound: "表示できる依頼がまだ見つかりません。送信直後の場合は作者が確認中です。しばらく待ってから再度ご確認いただくか、専用コードについて作者へご連絡ください。",
  errCodeLookup: "現在この依頼を開けません。送信直後の場合はしばらく待ってからお試しください。表示されない場合は専用コードについて作者へご連絡ください。",
  errGeneric: "操作を完了できませんでした。接続を確認して再度お試しください。",
  errAuthNotEnabled: "このログイン方法はまだ有効化されていません。作者にFirebase AuthenticationでGoogleまたは匿名ログインを有効化するようお伝えください。",
  errDbRules: "データベースルールが適用されていません。作者にFirebase Consoleで最新のfirestore.rulesを公開するようお伝えください。",
  valueLabels: {
    "大頭": "顔アップ", "胸像": "バストアップ", "半身": "上半身", "全身": "全身", "服設": "衣装デザイン",
    "特寫-眼睛": "瞳アップ", "特寫-手": "手のアップ", "Q版": "ちびキャラ",
    "塗鴉": "カラーラフ", "鋪色": "ベース塗り", "重點色": "差し色", "一般上色": "通常塗り",
    "精緻": "精密塗り", "寫實": "リアル厚塗り", "線稿": "線画",
    "表情貼": "表情スタンプ", "2頭身": "2頭身", "2.5頭身": "2.5頭身",
    "電子郵件": "メール", "其他": "その他", "人": "名", "未選規格": "規格未選択",
  },
  statusLabels: {
    inquiry: "相談中", confirmed: "確定済み", awaiting_deposit: "前金待ち", queued: "順番待ち",
    sketching: "ラフ制作中", sketch_confirmed: "ラフ確認中", awaiting_balance: "残金待ち",
    finalizing: "仕上げ中", completed: "完成", archived: "アーカイブ済み",
  },
  nextSteps: {
    inquiry: "作者が依頼内容を読んでいます。まもなく詳細をご確認します。",
    confirmed: "依頼内容が確定しました。作者の案内に従って次の手続きをお願いします。",
    awaiting_deposit: "案内に従って前金をお支払いください。入金確認後に制作順に入ります。",
    queued: "制作予定に入っています。順番に制作を開始します。",
    sketching: "ラフを制作中です。完成したら確認のご連絡をします。",
    sketch_confirmed: "ラフ確認中です。確認内容に基づいて次の作業を進めます。",
    awaiting_balance: "ラフが確定しました。案内に従って残金をお支払いください。",
    finalizing: "作品を仕上げ中です。納品のご連絡をお待ちください。",
    completed: "作品が完成しました。作者の案内に従って納品をご確認ください。",
    archived: "この依頼はアーカイブされています。必要な場合は作者へご連絡ください。",
  },
};

const ko: ClientTexts = {
  ...zh,
  brand: "Ling｜의뢰 창구", backHome: "처음으로 돌아가기",
  heroTitle: "의뢰 내용을 소중히 접수합니다.",
  heroSub: "의뢰서를 작성해 주세요. Google 계정이나 전용 코드로 진행 상황을 확인할 수 있습니다.",
  portfolioLink: "포트폴리오·의뢰 안내", tabSubmit: "의뢰서", tabProgress: "진행 확인",
  formTitle: "의뢰서", formSub: "작화 항목과 설정 자료 링크를 입력해 주세요. 내용을 확인하고 세부사항을 상담드립니다.",
  signOut: "로그아웃", googleFill: "Google 계정으로 작성", googleUse: "Google 계정 사용",
  name: "이름 *", contactChannel: "연락 방법", email: "이메일 *", handle: "계정/연락처",
  itemsTitle: "작화 항목 *", itemsSub: "한 그림에 여러 항목을 넣을 수 있습니다. 기본 가격은 인원수·범위·완성도에 따라 합산됩니다.",
  addItem: "항목 추가",
  pricingNotReady: "예상 가격은 작가의 가격 설정과 동기화됩니다. 현재 가격 설정된 항목을 불러오지 못했습니다. 작가가 한 번 로그인하면 자동 동기화됩니다.",
  estimate: "예상 기본 가격", estimateNote: (m) => `현재 배율 ×${m}로 계산했습니다. 최종 가격은 작가 확인 후 확정됩니다.`,
  rateNote: "환산 금액은 오늘 환율 기준 예상액이며, 결제는 NT$로 이루어집니다.",
  scheduleTitle: "기한·긴급·권리", queued: "대기 순서",
  queuedDetail: (w) => (w ? `${w} 이후 순서에 배정됩니다.` : "작가의 현재 대기 순서 이후에 배정됩니다."),
  reservation: "예약", reservationDetail: "순서가 가까워지면 알려드립니다.",
  rush: "긴급", rushDetail: "긴급 접수 시 이용할 수 있습니다.",
  reservationDate: "희망 예약일(선택)", rushDate: "긴급 마감일 *", rights: "권리 옵션",
  license: { commercial: "상업용", promotion: "홍보용", buyout: "바이아웃" },
  privacy: "공개 설정", privacyOpen: "공개 가능", privacyPermanent: "영구 비공개", privacyUntilOpt: "지정일 전까지 비공개", privacyUntil: "비공개 종료일",
  referenceUrls: "설정 자료/참고 자료 링크",
  referencePlaceholder: "Google Drive, Dropbox, 클라우드 앨범 등의 링크를 붙여넣어 주세요. 여러 개는 줄바꿈으로 구분합니다.",
  confirmTitle: "제출 전 확인 *",
  confirmBody: "포트폴리오와 의뢰 안내를 읽었고, 위 예상 기본 가격이 현재 항목과 배율에 따른 계산임을 이해합니다. 최종 총액은 캐릭터 설정, 구도, 배경, 세부사항, 기한, 권리 요구를 확인한 뒤 작가가 조정합니다.",
  sessionNote: "Google 계정을 사용하지 않으면 제한된 세션과 전용 코드가 발급됩니다. 소중히 보관해 주세요.",
  sending: "보내는 중…", send: "의뢰서 보내기", required: "필수",
  dialogTitle: "의뢰가 접수되었습니다", dialogBody: "의뢰 내용을 기록했습니다. 전용 코드를 복사해 보관하시고, 나중에 진행 확인에 사용해 주세요.",
  codeLabel: "전용 코드", copied: "전용 코드를 복사했습니다", copyCode: "전용 코드 복사", saved: "저장했습니다",
  itemTitle: (n) => `작화 항목 ${n}`, removeItem: "이 항목 삭제", characters: "인원수", scope: "작화 범위", qSize: "SD 규격", finish: "완성도", note: "메모",
  noOptions: "공개 가격 조합을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
  progressTitle: "진행 확인", progressSub: "작가가 공개한 의뢰·결제·작화 진행 상황을 표시합니다.",
  codePrompt: "Google 계정이 없으신가요? 전용 코드를 입력하세요", searching: "조회 중…", viewProgress: "진행 보기",
  emptyProgress: "공개된 의뢰를 아직 찾지 못했습니다. 방금 보내셨다면 작가의 확인을 기다려 주세요. 전용 코드로도 확인할 수 있습니다.",
  pendingBadge: "의뢰가 접수되었습니다", pendingTitle: "작가 확인 대기 중",
  pendingBody: (name) => `${name ? `${name}님, 의뢰를 기록했습니다. ` : "의뢰를 기록했습니다. "}작가가 확인하고 의뢰를 생성하면 자동으로 업데이트됩니다. 다시 보내실 필요는 없습니다.`,
  sentDate: "보낸 날짜",
  commissionOf: (name) => `${name}님의 의뢰`, rushBadge: "긴급", reservationBadge: "예약",
  viewDetails: "내용 보기", hideDetails: "내용 닫기", itemsLabel: "작화 항목", itemsPending: "작가 확인 후 제공됩니다.",
  commissionDate: "의뢰일", estimateLabel: "예상 기본 가격", estimateRef: "참고용이며, 요구 확인 후 조정됩니다.",
  deposit: "계약금", balance: "잔금", total: "총액",
  paymentHidden: "결제 정보는 현재 단계에서 숨겨져 있습니다. 필요하시면 작가에게 연락해 주세요.",
  progressLabel: "진행", currentStatus: (s) => `현재: ${s}`,
  paid: "납부 완료", unpaid: "미납", unrecorded: "기록 대기",
  scheduleWeek: "예정 주", dueDate: "마감일", weekNotSet: "주가 아직 정해지지 않았습니다",
  weekLabel: (m, w) => `${m}월 ${w}주차`,
  waitingConfirm: "작가 확인 대기", afterConfirm: "확인 후 제공", orderDelivered: "의뢰가 접수되었습니다",
  errRequired: "이름, 이메일, 작화 항목을 1개 이상 입력한 뒤 보내 주세요.",
  errRushDate: "긴급 의뢰 시 배율 판정을 위해 긴급 마감일을 입력해 주세요.",
  errTerms: "의뢰 안내를 읽고 예상 가격이 참고용임을 확인한 뒤 보내 주세요.",
  errFirebase: "Firebase 설정이 완료되지 않았습니다.", errCode: "전용 코드를 모두 입력해 주세요.",
  errNotFound: "조회 가능한 의뢰를 아직 찾지 못했습니다. 방금 보내셨다면 작가가 확인 중이니 잠시 후 다시 확인하시거나, 전용 코드를 작가에게 문의해 주세요.",
  errCodeLookup: "지금은 이 의뢰를 열 수 없습니다. 방금 보내셨다면 잠시 후 다시 시도해 주세요. 계속 보이지 않으면 전용 코드를 작가에게 문의해 주세요.",
  errGeneric: "작업을 완료하지 못했습니다. 연결을 확인하고 다시 시도해 주세요.",
  errAuthNotEnabled: "이 로그인 방식이 아직 활성화되지 않았습니다. 작가에게 Firebase Authentication에서 Google 또는 익명 로그인을 활성화해 달라고 알려 주세요.",
  errDbRules: "데이터베이스 규칙이 적용되지 않았습니다. 작가에게 Firebase Console에서 최신 firestore.rules를 게시해 달라고 알려 주세요.",
  valueLabels: {
    "大頭": "얼굴 클로즈업", "胸像": "흉상", "半身": "반신", "全身": "전신", "服設": "의상 디자인",
    "特寫-眼睛": "눈 클로즈업", "特寫-手": "손 클로즈업", "Q版": "SD 캐릭터",
    "塗鴉": "컬러 스케치", "鋪色": "밑색", "重點色": "포인트 컬러", "一般上色": "일반 채색",
    "精緻": "정밀 채색", "寫實": "리얼 페인팅", "線稿": "선화",
    "表情貼": "표정 스티커", "2頭身": "2등신", "2.5頭身": "2.5등신",
    "電子郵件": "이메일", "其他": "기타", "人": "명", "未選規格": "규격 미선택",
  },
  statusLabels: {
    inquiry: "문의 중", confirmed: "확정됨", awaiting_deposit: "계약금 대기", queued: "대기 중",
    sketching: "스케치 제작 중", sketch_confirmed: "스케치 확인 중", awaiting_balance: "잔금 대기",
    finalizing: "마무리 중", completed: "완성", archived: "보관됨",
  },
  nextSteps: {
    inquiry: "작가가 의뢰 내용을 읽고 있습니다. 곧 세부사항을 확인드립니다.",
    confirmed: "의뢰 내용이 확정되었습니다. 작가의 안내에 따라 다음 단계를 진행해 주세요.",
    awaiting_deposit: "안내에 따라 계약금을 납부해 주세요. 입금 확인 후 작업 순서에 들어갑니다.",
    queued: "작업 일정에 포함되었습니다. 순서대로 작업을 시작합니다.",
    sketching: "스케치를 제작 중입니다. 완성되면 확인 연락을 드립니다.",
    sketch_confirmed: "스케치 확인 중입니다. 확인 내용에 따라 다음 작업을 진행합니다.",
    awaiting_balance: "스케치가 확정되었습니다. 안내에 따라 잔금을 납부해 주세요.",
    finalizing: "작품을 마무리 중입니다. 전달 안내를 기다려 주세요.",
    completed: "작품이 완성되었습니다. 작가의 안내에 따라 전달을 확인해 주세요.",
    archived: "이 의뢰는 보관되었습니다. 필요하시면 작가에게 연락해 주세요.",
  },
};

export const clientTexts: Record<PortfolioLang, ClientTexts> = { zh, en, ja, ko };

/** 選項值（中文原值）→ 顯示文字；未對應時原樣顯示。 */
export function clientValueLabel(lang: PortfolioLang, value: string): string {
  return clientTexts[lang].valueLabels[value] ?? value;
}

/** 後台存的中文摘要（如「2 人 · 半身 · 一般上色」）逐詞換成顯示語言。 */
export function translateSummary(lang: PortfolioLang, summary: string): string {
  if (lang === "zh") return summary;
  const labels = clientTexts[lang].valueLabels;
  return Object.keys(labels)
    .sort((a, b) => b.length - a.length)
    .reduce((text, key) => text.split(key).join(labels[key]), summary);
}

/** 後台存的中文週次標籤（如「5月第二週」「尚未排定週次」）換成顯示語言。 */
export function translateWeekLabel(lang: PortfolioLang, label: string): string {
  const t = clientTexts[lang];
  if (lang === "zh" || !label) return label;
  if (label === "尚未排定週次") return t.weekNotSet;
  if (label === "繪師確認後提供") return t.afterConfirm;
  const match = label.match(/^(\d+)月第([一二三四五六])週$/);
  if (match) return t.weekLabel(Number(match[1]), "一二三四五六".indexOf(match[2]) + 1);
  return label;
}

/** 後台存的中文日期（2026年12月31日）換成 ISO 顯示。 */
export function translateDateLabel(lang: PortfolioLang, label: string): string {
  if (lang === "zh" || !label) return label;
  const match = label.match(/^(\d+)年(\d+)月(\d+)日$/);
  return match ? `${match[1]}/${match[2]}/${match[3]}` : label;
}
