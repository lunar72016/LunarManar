// 作品集多語言文案：繁中為原文，英/日/韓為對應翻譯。
// 分類與價目表以 id / 順序對應 portfolio.ts 的資料，價格數字不變（NT$）。
export type PortfolioLang = "zh" | "en" | "ja" | "ko";

export const portfolioLangOptions: Array<{ lang: PortfolioLang; label: string }> = [
  { lang: "zh", label: "繁中" },
  { lang: "en", label: "EN" },
  { lang: "ja", label: "日本語" },
  { lang: "ko", label: "한국어" },
];

export interface PortfolioTexts {
  artistName: string;
  statusText: string;
  tagline: string;
  heroButtons: [string, string, string];
  statsTitle: string;
  statsLine: (categories: number, artworks: number) => string;
  heroAlt: string;
  avatarAlt: string;
  portfolioTitle: string;
  portfolioSub: string;
  pricingTitle: string;
  termsTitle: string;
  termsIntro: string;
  processTitle: string;
  processSteps: Array<{ title: string; body: string }>;
  licenseTitle: string;
  licenseText: string;
  paymentTitle: string;
  paymentText: string;
  notesTitle: string;
  notesText: string;
  pricingNotes: string[];
  categoryNames: Record<number, string>;
  categoryDescriptions: Record<number, string>;
  pricingGroups: Array<{
    name: string;
    description: string;
    items: Array<{ label: string; note?: string }>;
    note?: string;
  }>;
  priceFrom: (price: string) => string;
  priceAsk: string;
  countBadge: (count: number) => string;
  categoryAria: (name: string) => string;
  sensitive: string;
  sensitiveAria: (name: string) => string;
  tapToReveal: string;
  loading: string;
  loadFailed: string;
  tapToReload: string;
  close: string;
  back: string;
  previewHint: string;
  artworkAria: (name: string) => string;
  prev: string;
  next: string;
  goCommission: string;
  commissionButton: string;
  commissionButtonChar: string;
  contactAria: string;
  copyright: string;
  emphasisKeywords: string[];
  /** 外語版匯率說明（繁中不顯示，回傳空字串）。 */
  rateNote: (date: string) => string;
}

const zh: PortfolioTexts = {
  artistName: "柳慕縈｜插畫設計",
  statusText: "委託受付中",
  tagline: "插畫 | 人像 | 角色設計",
  heroButtons: ["看作品集", "價目表", "委託須知"],
  statsTitle: "插畫作品集",
  statsLine: (c, a) => `${c} 個畫風分類・${a} 件公開作品`,
  heroAlt: "柳慕縈形象主視覺",
  avatarAlt: "柳慕縈頭像",
  portfolioTitle: "作品集",
  portfolioSub: "依畫風分類，點進去看範例作品",
  pricingTitle: "價目表",
  termsTitle: "委託須知",
  termsIntro: "以下包含計費方式及版權歸屬等重要聲明。\n請先閱讀完整內容，同意後才進行委託。",
  processTitle: "委託流程",
  processSteps: [
    { title: "投單及內容討論", body: "請先填寫委託單，收到訂單後，會向您了解您的詳細需求，討論結束後會先給出預估價格。" },
    { title: "預付訂金", body: "您需要先支付預估價格的50%作為訂金。收到款項後才會正式進入排單，並開始繪製草稿。" },
    { title: "草稿及定價", body: "此階段需來回討論，細節可免費修改（大幅改動會酌量加價）。確認無誤後給出定價。" },
    { title: "支付尾款", body: "尾款金額為【定價】扣除【訂金】。確認收到款項後即開始繪製。" },
    { title: "完稿確認", body: "完稿返圖。若非我方明顯失誤，則不提供修改。" },
    { title: "成品寄出", body: "寄出方式為電子檔。會提供PNG大圖，以及JPG檔（有電子水印）。如需公布於公開平台，請使用JPG檔。" },
  ],
  licenseTitle: "授權說明",
  licenseText: `平台上之報價為授權個人收藏使用之價格：
・本人保有對作品之一切權利。但保證自我規範不將作品轉售或未經同意投稿於任何比賽。
・委託人所獲得的作品上會有簽名或浮水印（以不妨礙畫面為準）。
・您可以將作品裁切、排版、套用濾鏡（但不能進行二次創作或重繪修改）、用於個人收藏、公開於網路並標明繪師。

如您有以下需求，可另以其他授權方案之價格進行購買，價格將視需求程度 *1.5～*5：
・需要無簽名版本、要求繪師不可公開作品、活動宣傳、輸出印製、製成商品或用於商業行為、進行二次創作或重繪修改、轉售等。`,
  paymentTitle: "付款方式",
  paymentText: `・郵局轉帳、無卡、無摺存款
・其他銀行轉帳
・超商代碼
・PayPal
（請自行負擔手續費。）`,
  notesTitle: "注意事項",
  notesText: `契約訂定：支付訂金視為同意流程並建立契約，除非我方違約，否則不予退還。
如需 R15、R18（如血腥、色情、任何其他需求），將酌收額外費用。
只要無法配合正常排單時間，需要繪師提早開始繪製者，皆算急單，需額外加價，價格視緊急程度 *1.5～*3。
工期視複雜度而定，自通知開始繪製起算，約 2～15 個工作日。排單時間若延遲或提前都會提前告知，善盡告知之義務。
僅接受已成年者之委託，未成年者請由監護人協助委託，請自行衡量經濟能力。`,
  pricingNotes: [
    "以下為個人收藏授權之起價，其他授權方案請見授權說明。",
    "所有項目皆依服飾設定及動作複雜度加價。",
    "上色項目的背景及光影另外計價。",
  ],
  categoryNames: {
    1: "黑白線稿", 2: "重點色", 3: "塗鴉", 4: "鋪色", 5: "一般上色", 6: "精緻上色",
    7: "寫實厚塗", 8: "Q版", 9: "眼睛條", 10: "手部特寫", 11: "特殊需求",
  },
  categoryDescriptions: {
    1: "純線稿漫畫，無上色",
    2: "簡單灰階上色，在眼睛、飾品或其他重點小物加做單色點綴",
    3: "全彩上色，會有雜線、溢色，可用於繪製簡單背景的插畫",
    4: "精稿填色塊，僅臉部簡單上色，適用於製作人物設定、三視圖等",
    5: "精稿，簡單上色，適用於繪製淡雅風格的人物立繪",
    6: "精稿，精緻上色，強調材質與光影，適合頭貼、精美插畫",
    7: "無線稿，厚塗，強調材質與光影，適合頭貼、精美插畫",
    8: "可選擇不同頭身比例，可用於繪製表情貼圖",
    9: "眼睛特寫，傳達角色神情與情緒，也適用於人物設定圖",
    10: "",
    11: "R15、R18等，如血腥、裸露、色情、獵奇等，請提前告知並討論",
  },
  pricingGroups: [
    { name: "黑白線稿", description: "純線稿，無上色", items: [{ label: "胸像" }, { label: "半身" }, { label: "全身" }] },
    { name: "重點色", description: "簡單灰階上色，在眼睛、飾品或其他重點小物加做單色點綴", items: [{ label: "胸像" }, { label: "半身" }, { label: "全身" }] },
    { name: "塗鴉", description: "全彩上色，會有雜線、溢色", items: [{ label: "胸像", note: "不含手" }, { label: "半身" }, { label: "全身" }] },
    { name: "鋪色", description: "精稿填色塊，僅臉部簡單上色", items: [{ label: "胸像", note: "不含手" }, { label: "半身" }, { label: "全身" }] },
    { name: "一般上色", description: "精稿，簡單上色", items: [{ label: "頭貼" }, { label: "胸像", note: "不含手" }, { label: "半身" }, { label: "全身" }] },
    { name: "精緻上色", description: "精稿，精緻上色，強調材質與光影", items: [{ label: "頭貼" }, { label: "胸像", note: "不含手" }, { label: "半身" }, { label: "全身" }] },
    { name: "寫實厚塗", description: "無線稿，厚塗，強調材質與光影", items: [{ label: "頭貼" }, { label: "胸像", note: "不含手" }, { label: "半身" }, { label: "全身" }] },
    { name: "Q版", description: "分頭身比例、表情貼", items: [{ label: "2頭身" }, { label: "2.5頭身" }, { label: "表情貼（半身）" }] },
    { name: "眼睛條", description: "一雙", items: [{ label: "重點色" }, { label: "精緻上色", note: "含髮絲" }, { label: "寫實厚塗", note: "含髮絲光影" }] },
    { name: "手部特寫", description: "單手至手腕", items: [{ label: "線稿" }, { label: "一般上色" }, { label: "精緻上色" }, { label: "寫實厚塗" }] },
    { name: "特殊需求", description: "R15、R18等，如血腥、裸露、色情、獵奇等，請提前告知並討論", items: [{ label: "依需求程度酌收額外費用" }] },
    {
      name: "角色設計", description: "角色造型與服裝設計，含立繪",
      items: [{ label: "鋪色" }, { label: "一般上色" }, { label: "精緻上色" }, { label: "寫實厚塗" }],
      note: "實際金額會根據精緻度、服裝複雜度、人體範圍等條件調整。",
    },
  ],
  priceFrom: (p) => `${p} 起`,
  priceAsk: "洽談",
  countBadge: (n) => `${n} 件`,
  categoryAria: (name) => `${name}，點開看作品`,
  sensitive: "敏感內容",
  sensitiveAria: (name) => `${name}（敏感內容）`,
  tapToReveal: "點按顯示",
  loading: "圖片載入中…",
  loadFailed: "圖片載入中斷",
  tapToReload: "點按重新載入",
  close: "關閉",
  back: "返回作品集",
  previewHint: "點選作品放大檢視",
  artworkAria: (name) => `${name}，點開放大檢視`,
  prev: "上一張",
  next: "下一張",
  goCommission: "前往委託單",
  commissionButton: "委託單",
  commissionButtonChar: "委",
  contactAria: "聯絡方式",
  copyright: "本站作品未經授權請勿轉載、複製或用於商業用途。",
  emphasisKeywords: [
    "未成年者請由監護人協助委託", "支付訂金視為同意流程並建立契約", "不能進行二次創作或重繪修改",
    "【定價】扣除【訂金】", "JPG檔（有電子水印）", "2～15 個工作日", "簽名或浮水印", "不將作品轉售",
    "自行負擔手續費", "無簽名版本", "不可公開作品", "R15、R18", "*1.5～*5", "*1.5～*3", "個人收藏",
    "一切權利", "未經同意", "標明繪師", "商業行為", "不予退還", "額外費用", "大幅改動會酌量加價",
    "依服飾設定及動作複雜度加價", "背景及光影另外計價", "精緻度", "服裝複雜度", "人體範圍",
    "填寫委託單", "預估價格", "免費修改", "不提供修改", "定價", "PNG大圖", "已成年", "50%", "急單", "轉售",
  ],
  rateNote: () => "",
};

const en: PortfolioTexts = {
  artistName: "Ling | Illustration",
  statusText: "Commissions Open",
  tagline: "Illustration | Portraits | Character Design",
  heroButtons: ["Portfolio", "Prices", "Terms"],
  statsTitle: "Illustration Portfolio",
  statsLine: (c, a) => `${c} styles · ${a} artworks`,
  heroAlt: "Ling character illustration",
  avatarAlt: "Ling avatar",
  portfolioTitle: "Portfolio",
  portfolioSub: "Tap a style to view samples",
  pricingTitle: "Price List",
  termsTitle: "Commission Terms",
  termsIntro: "Important notes on pricing and copyright.\nPlease read in full and commission only if you agree.",
  processTitle: "Commission Process",
  processSteps: [
    { title: "Request & Discussion", body: "Please fill out the commission form first. Once I receive your request, I'll discuss your detailed requirements with you and provide an estimated price afterwards." },
    { title: "50% Deposit", body: "A deposit of 50% of the estimated price is required upfront. Your slot is officially reserved and sketching begins once payment is received." },
    { title: "Sketch & Final Price", body: "We'll go back and forth on the sketch at this stage. Detail adjustments are free (major changes may incur an additional fee). The final price is confirmed once everything is approved." },
    { title: "Remaining Balance", body: "The remaining balance is the 【final price】 minus the 【deposit】. Rendering begins once payment is confirmed." },
    { title: "Final Check", body: "I'll send you the finished artwork for review. Revisions are not provided unless there is a clear mistake on my part." },
    { title: "Delivery", body: "Delivered as digital files: a large PNG, plus a JPG (with a digital watermark). Please use the JPG version when posting on public platforms." },
  ],
  licenseTitle: "Licensing",
  licenseText: `Prices listed are for a personal-collection license:
・I retain all rights to the artwork, but I guarantee that I will not resell it or enter it into any contest without your consent.
・The artwork you receive will bear a signature or watermark (placed so as not to interfere with the image).
・You may crop, lay out, and apply filters to the artwork (but may not create derivative works or redraw/modify it), keep it for personal collection, and post it online with credit to the artist.

For the following needs, other licensing plans are available at *1.5–*5 depending on the scope:
・A version without signature, keeping the artwork private (artist may not post it), event promotion, printing, merchandise, commercial use, derivative works or redraw/modification, resale, etc.`,
  paymentTitle: "Payment Methods",
  paymentText: `・Taiwan post office transfer / cardless deposit
・Other Taiwan bank transfer
・Taiwan convenience store payment code
・PayPal (international payments welcome)
（Transaction fees are to be covered by the client.）`,
  notesTitle: "Please Note",
  notesText: `Agreement: Paying the deposit signifies agreement to this process and forms a contract; deposits are non-refundable unless I breach the agreement.
R15 / R18 requests (gore, sexual content, or any other special requirements) incur an additional fee.
Any request that cannot follow the normal queue and requires me to start earlier counts as a rush order, priced at *1.5–*3 depending on urgency.
Turnaround depends on complexity, roughly 2–15 business days from the start notice. Any change to the schedule, earlier or later, will be communicated in advance.
Commissions are accepted from adults only; minors must commission through a guardian. Please consider your budget carefully.`,
  pricingNotes: [
    "Starting prices for a personal-collection license (NT$). See Licensing for other plans.",
    "All items are priced up depending on outfit design and pose complexity.",
    "Backgrounds and lighting/shading for colored pieces are priced separately.",
  ],
  categoryNames: {
    1: "Line Art", 2: "Accent Color", 3: "Color Sketch", 4: "Flat Color Base", 5: "Standard Coloring",
    6: "Detailed Coloring", 7: "Realistic Painterly", 8: "Chibi", 9: "Eye Close-up",
    10: "Hand Close-up", 11: "Special Requests",
  },
  categoryDescriptions: {
    1: "Pure line art, no coloring",
    2: "Simple grayscale shading with a single accent color on the eyes, accessories, or small details",
    3: "Full color with loose lines and slight color overflow; suitable for illustrations with simple backgrounds",
    4: "Clean line art with flat color blocks, simple coloring on the face only; suited for character sheets and turnaround views",
    5: "Clean line art with simple coloring; suited for soft, elegant character illustrations",
    6: "Clean line art with detailed coloring, emphasizing texture and light; great for icons and polished illustrations",
    7: "No line art — painterly rendering emphasizing texture and light; great for icons and polished illustrations",
    8: "Choose your preferred head-to-body ratio; suitable for emote stickers",
    9: "Eye close-ups that convey expression and emotion; also suited for character sheets",
    10: "",
    11: "R15 / R18 content such as gore, nudity, sexual or extreme themes — please let me know and discuss in advance",
  },
  pricingGroups: [
    { name: "Line Art", description: "Pure line art, no coloring", items: [{ label: "Bust-up" }, { label: "Half-body" }, { label: "Full-body" }] },
    { name: "Accent Color", description: "Simple grayscale shading with a single accent color on eyes, accessories, or small details", items: [{ label: "Bust-up" }, { label: "Half-body" }, { label: "Full-body" }] },
    { name: "Color Sketch", description: "Full color with loose lines and slight color overflow", items: [{ label: "Bust-up", note: "hands not included" }, { label: "Half-body" }, { label: "Full-body" }] },
    { name: "Flat Color Base", description: "Clean line art with flat color blocks, simple coloring on the face only", items: [{ label: "Bust-up", note: "hands not included" }, { label: "Half-body" }, { label: "Full-body" }] },
    { name: "Standard Coloring", description: "Clean line art, simple coloring", items: [{ label: "Icon" }, { label: "Bust-up", note: "hands not included" }, { label: "Half-body" }, { label: "Full-body" }] },
    { name: "Detailed Coloring", description: "Clean line art, detailed coloring with texture and light", items: [{ label: "Icon" }, { label: "Bust-up", note: "hands not included" }, { label: "Half-body" }, { label: "Full-body" }] },
    { name: "Realistic Painterly", description: "No line art, painterly rendering with texture and light", items: [{ label: "Icon" }, { label: "Bust-up", note: "hands not included" }, { label: "Half-body" }, { label: "Full-body" }] },
    { name: "Chibi", description: "By head-to-body ratio; emote stickers", items: [{ label: "2-head" }, { label: "2.5-head" }, { label: "Emote sticker (half-body)" }] },
    { name: "Eye Close-up", description: "One pair", items: [{ label: "Accent Color" }, { label: "Detailed Coloring", note: "hair strands included" }, { label: "Realistic Painterly", note: "hair & lighting included" }] },
    { name: "Hand Close-up", description: "One hand, up to the wrist", items: [{ label: "Line Art" }, { label: "Standard Coloring" }, { label: "Detailed Coloring" }, { label: "Realistic Painterly" }] },
    { name: "Special Requests", description: "R15 / R18 content such as gore, nudity, sexual or extreme themes — please discuss in advance", items: [{ label: "Additional fee depending on the request" }] },
    {
      name: "Character Design",
      description: "Character styling and costume design, standing illustration included",
      items: [{ label: "Flat Color Base" }, { label: "Standard Coloring" }, { label: "Detailed Coloring" }, { label: "Realistic Painterly" }],
      note: "The final price varies with detail level, costume complexity, body coverage, and similar factors.",
    },
  ],
  priceFrom: (p) => `from ${p}`,
  priceAsk: "Ask",
  countBadge: (n) => `${n} works`,
  categoryAria: (name) => `${name}, tap to view works`,
  sensitive: "Sensitive content",
  sensitiveAria: (name) => `${name} (sensitive content)`,
  tapToReveal: "Tap to reveal",
  loading: "Loading image…",
  loadFailed: "Image failed to load",
  tapToReload: "Tap to reload",
  close: "Close",
  back: "Back to portfolio",
  previewHint: "Tap a work to view it larger",
  artworkAria: (name) => `${name}, tap to view larger`,
  prev: "Previous",
  next: "Next",
  goCommission: "Go to Commission Form",
  commissionButton: "Commission Form",
  commissionButtonChar: "✎",
  contactAria: "Contact",
  copyright: "Please do not repost, copy, or use the artworks on this site commercially without permission.",
  emphasisKeywords: [
    "minors must commission through a guardian", "Paying the deposit signifies agreement to this process and forms a contract",
    "may not create derivative works or redraw/modify it", "【final price】 minus the 【deposit】",
    "JPG (with a digital watermark)", "2–15 business days", "signature or watermark", "will not resell it",
    "covered by the client", "without signature", "artist may not post it", "R15 / R18", "*1.5–*5", "*1.5–*3",
    "personal-collection license", "all rights", "without your consent", "credit to the artist",
    "commercial use", "non-refundable", "additional fee", "major changes may incur an additional fee",
    "priced up depending on outfit design and pose complexity", "priced separately",
    "detail level", "costume complexity", "body coverage",
    "fill out the commission form", "estimated price", "are free", "Revisions are not provided",
    "final price", "large PNG", "adults only", "50%", "rush order", "resale",
  ],
  rateNote: (date) =>
    `Converted prices are estimates based on the exchange rate${date ? ` (${date})` : ""}; actual payment is charged in NT$ (New Taiwan Dollars).`,
};

const ja: PortfolioTexts = {
  artistName: "柳慕縈｜イラスト",
  statusText: "依頼受付中",
  tagline: "イラスト｜人物画｜キャラデザイン",
  heroButtons: ["作品集", "料金表", "依頼案内"],
  statsTitle: "イラスト作品集",
  statsLine: (c, a) => `${c} カテゴリー・${a} 点公開中`,
  heroAlt: "柳慕縈のキャラクターイラスト",
  avatarAlt: "柳慕縈のアイコン",
  portfolioTitle: "作品集",
  portfolioSub: "画風別にサンプル作品を表示",
  pricingTitle: "料金表",
  termsTitle: "依頼について",
  termsIntro: "料金や著作権の大切なお知らせです。\n全文をご確認のうえ、ご依頼ください。",
  processTitle: "依頼の流れ",
  processSteps: [
    { title: "申し込み・内容相談", body: "まず依頼フォームをご記入ください。受付後、詳細なご希望を伺い、相談終了後に見積もり金額をお伝えします。" },
    { title: "前金のお支払い", body: "見積もり金額の50%を前金としてお支払いください。入金確認後、正式に順番待ちに入り、ラフ制作を開始します。" },
    { title: "ラフ・金額確定", body: "この段階で何度か相談しながら進めます。細部の修正は無料です（大幅な変更は追加料金がかかる場合があります）。確認後、確定金額をお伝えします。" },
    { title: "残金のお支払い", body: "残金は【確定金額】から【前金】を差し引いた金額です。入金確認後に本制作を開始します。" },
    { title: "完成確認", body: "完成イラストをお送りします。私の明らかなミスでない限り、修正はお受けできません。" },
    { title: "納品", body: "データ納品となります。PNG大サイズ画像と、JPG（電子透かし入り）をお渡しします。公開プラットフォームへの投稿にはJPGをご使用ください。" },
  ],
  licenseTitle: "利用範囲について",
  licenseText: `表示価格は個人利用（個人コレクション）ライセンスの料金です：
・作品に関する一切の権利は私が保持します。ただし、作品を転売したり、同意なくコンテストに応募したりしないことをお約束します。
・お渡しする作品にはサインまたは透かしが入ります（画面の妨げにならない範囲で）。
・作品の切り抜き、レイアウト、フィルター加工（ただし二次創作や描き直し・改変は不可）、個人コレクション、作者名を明記したうえでのネット公開が可能です。

以下のご希望がある場合は、内容に応じて *1.5～*5 の別ライセンス料金で承ります：
・サインなしバージョン、作者による作品公開の禁止、イベント宣伝、印刷出力、グッズ化や商用利用、二次創作や描き直し・改変、転売など。`,
  paymentTitle: "お支払い方法",
  paymentText: `・台湾郵便局振込、カードなし預金
・台湾のその他銀行振込
・台湾コンビニ支払いコード
・PayPal（海外からのお支払いも可能です）
（手数料はご負担ください。）`,
  notesTitle: "注意事項",
  notesText: `契約について：前金のお支払いをもって本手続きへの同意と契約成立とみなします。私の契約違反でない限り、返金はいたしません。
R15、R18（流血、性的表現、その他特殊なご希望）が必要な場合は追加料金をいただきます。
通常の順番待ちに合わせられず、早めの制作開始が必要な場合はすべて特急扱いとなり、緊急度に応じて *1.5～*3 の追加料金がかかります。
制作期間は複雑さにより、開始通知から約2～15営業日です。順番の前後変更がある場合は事前にお知らせします。
ご依頼は成年の方のみお受けします。未成年の方は保護者を通じてご依頼ください。ご予算は無理のない範囲でご検討ください。`,
  pricingNotes: [
    "個人利用ライセンスの開始価格です（NT$）。他のライセンスは下記をご覧ください。",
    "衣装やポーズの複雑さで追加料金がかかります。",
    "背景と光影は別途料金です。",
  ],
  categoryNames: {
    1: "線画", 2: "差し色", 3: "カラーラフ", 4: "ベース塗り", 5: "通常塗り",
    6: "精密塗り", 7: "リアル厚塗り", 8: "ちびキャラ", 9: "瞳アップ",
    10: "手のアップ", 11: "特殊依頼",
  },
  categoryDescriptions: {
    1: "純粋な線画、着色なし",
    2: "シンプルなグレースケール塗りに、瞳やアクセサリーなど重点部分へ単色を差し色",
    3: "フルカラー、ラフな線とはみ出しあり。シンプルな背景のイラストに適しています",
    4: "清書に色面を置き、顔のみ簡易着色。キャラクター設定資料や三面図に適しています",
    5: "清書、シンプルな着色。淡く上品な雰囲気の立ち絵に適しています",
    6: "清書、質感と光影を強調した精密な着色。アイコンや精美なイラストに適しています",
    7: "線画なし、質感と光影を強調した厚塗り。アイコンや精美なイラストに適しています",
    8: "頭身比を選べます。表情スタンプの制作に適しています",
    9: "瞳のクローズアップで表情や感情を表現。キャラクター設定資料にも適しています",
    10: "",
    11: "R15、R18など（流血、露出、性的表現、猟奇など）は事前にご相談ください",
  },
  pricingGroups: [
    { name: "線画", description: "純粋な線画、着色なし", items: [{ label: "バストアップ" }, { label: "上半身" }, { label: "全身" }] },
    { name: "差し色", description: "シンプルなグレースケール塗りに、瞳やアクセサリーなどへ単色を差し色", items: [{ label: "バストアップ" }, { label: "上半身" }, { label: "全身" }] },
    { name: "カラーラフ", description: "フルカラー、ラフな線とはみ出しあり", items: [{ label: "バストアップ", note: "手は含まれません" }, { label: "上半身" }, { label: "全身" }] },
    { name: "ベース塗り", description: "清書に色面を置き、顔のみ簡易着色", items: [{ label: "バストアップ", note: "手は含まれません" }, { label: "上半身" }, { label: "全身" }] },
    { name: "通常塗り", description: "清書、シンプルな着色", items: [{ label: "アイコン" }, { label: "バストアップ", note: "手は含まれません" }, { label: "上半身" }, { label: "全身" }] },
    { name: "精密塗り", description: "清書、質感と光影を強調した精密な着色", items: [{ label: "アイコン" }, { label: "バストアップ", note: "手は含まれません" }, { label: "上半身" }, { label: "全身" }] },
    { name: "リアル厚塗り", description: "線画なし、質感と光影を強調した厚塗り", items: [{ label: "アイコン" }, { label: "バストアップ", note: "手は含まれません" }, { label: "上半身" }, { label: "全身" }] },
    { name: "ちびキャラ", description: "頭身比別、表情スタンプ", items: [{ label: "2頭身" }, { label: "2.5頭身" }, { label: "表情スタンプ（上半身）" }] },
    { name: "瞳アップ", description: "両目", items: [{ label: "差し色" }, { label: "精密塗り", note: "髪の毛束込み" }, { label: "リアル厚塗り", note: "髪と光影込み" }] },
    { name: "手のアップ", description: "片手・手首まで", items: [{ label: "線画" }, { label: "通常塗り" }, { label: "精密塗り" }, { label: "リアル厚塗り" }] },
    { name: "特殊依頼", description: "R15、R18など（流血、露出、性的表現、猟奇など）は事前にご相談ください", items: [{ label: "内容に応じて追加料金" }] },
    {
      name: "キャラクターデザイン",
      description: "キャラクターの造型と衣装デザイン、立ち絵込み",
      items: [{ label: "ベース塗り" }, { label: "通常塗り" }, { label: "精密塗り" }, { label: "リアル厚塗り" }],
      note: "実際の金額は精密さ、衣装の複雑さ、体の範囲などの条件により調整されます。",
    },
  ],
  priceFrom: (p) => `${p}〜`,
  priceAsk: "要相談",
  countBadge: (n) => `${n} 点`,
  categoryAria: (name) => `${name}、タップで作品を表示`,
  sensitive: "センシティブな内容",
  sensitiveAria: (name) => `${name}（センシティブな内容）`,
  tapToReveal: "タップで表示",
  loading: "画像を読み込み中…",
  loadFailed: "画像の読み込みに失敗しました",
  tapToReload: "タップで再読み込み",
  close: "閉じる",
  back: "作品一覧へ戻る",
  previewHint: "作品をタップすると大きく表示されます",
  artworkAria: (name) => `${name}、タップで拡大表示`,
  prev: "前の作品",
  next: "次の作品",
  goCommission: "依頼フォームへ",
  commissionButton: "依頼フォーム",
  commissionButtonChar: "依",
  contactAria: "連絡先",
  copyright: "当サイトの作品を無断で転載、複製、商用利用することはご遠慮ください。",
  emphasisKeywords: [
    "未成年の方は保護者を通じてご依頼ください", "前金のお支払いをもって本手続きへの同意と契約成立とみなします",
    "二次創作や描き直し・改変は不可", "【確定金額】から【前金】", "JPG（電子透かし入り）", "約2～15営業日",
    "サインまたは透かし", "転売したり", "手数料はご負担ください", "サインなしバージョン", "作品公開の禁止",
    "R15、R18", "*1.5～*5", "*1.5～*3", "個人利用（個人コレクション）ライセンス", "一切の権利", "同意なく",
    "作者名を明記", "商用利用", "返金はいたしません", "追加料金", "大幅な変更は追加料金がかかる場合があります",
    "衣装設定とポーズの複雑さにより追加料金がかかります", "背景と光影は別途料金となります",
    "精密さ", "衣装の複雑さ", "体の範囲",
    "依頼フォームをご記入ください", "見積もり金額", "無料です", "修正はお受けできません",
    "確定金額", "PNG大サイズ画像", "成年の方のみ", "50%", "特急扱い", "転売",
  ],
  rateNote: (date) =>
    `換算価格は参考為替レート${date ? `（${date}）` : ""}による目安です。実際のお支払いはNT$（ニュー台湾ドル）建てとなります。`,
};

const ko: PortfolioTexts = {
  artistName: "柳慕縈｜일러스트",
  statusText: "커미션 접수 중",
  tagline: "일러스트 | 인물화 | 캐릭터 디자인",
  heroButtons: ["포트폴리오", "가격표", "의뢰 안내"],
  statsTitle: "일러스트 포트폴리오",
  statsLine: (c, a) => `${c}개 스타일 분류・공개 작품 ${a}점`,
  heroAlt: "柳慕縈 캐릭터 일러스트",
  avatarAlt: "柳慕縈 아바타",
  portfolioTitle: "포트폴리오",
  portfolioSub: "화풍별로 샘플 작품 보기",
  pricingTitle: "가격표",
  termsTitle: "의뢰 안내",
  termsIntro: "요금과 저작권에 관한 중요한 안내입니다.\n전문을 확인하시고 동의 후 의뢰해 주세요.",
  processTitle: "의뢰 과정",
  processSteps: [
    { title: "신청 및 내용 상담", body: "먼저 의뢰서를 작성해 주세요. 신청을 받으면 상세한 요구사항을 확인하고, 상담이 끝나면 예상 가격을 알려드립니다." },
    { title: "계약금 선납", body: "예상 가격의 50%를 계약금으로 먼저 지불해 주세요. 입금이 확인되면 정식으로 대기 순서에 들어가 스케치를 시작합니다." },
    { title: "스케치 및 가격 확정", body: "이 단계에서는 여러 차례 상담하며 진행합니다. 세부 수정은 무료입니다(큰 변경은 추가 요금이 발생할 수 있습니다). 확인이 끝나면 확정 가격을 알려드립니다." },
    { title: "잔금 지불", body: "잔금은 【확정 가격】에서 【계약금】을 제외한 금액입니다. 입금이 확인되면 본 작업을 시작합니다." },
    { title: "완성 확인", body: "완성본을 보내드립니다. 저의 명백한 실수가 아닌 경우 수정은 제공되지 않습니다." },
    { title: "작품 전달", body: "디지털 파일로 전달합니다. PNG 대형 이미지와 JPG 파일(전자 워터마크 포함)을 제공합니다. 공개 플랫폼에 게시하실 때는 JPG 파일을 사용해 주세요." },
  ],
  licenseTitle: "라이선스 안내",
  licenseText: `표시된 가격은 개인 소장 라이선스 기준 가격입니다:
・작품에 대한 모든 권리는 제가 보유합니다. 다만 작품을 재판매하거나 동의 없이 대회에 출품하지 않을 것을 보장합니다.
・전달받으시는 작품에는 서명 또는 워터마크가 들어갑니다(화면을 방해하지 않는 범위에서).
・작품을 자르기, 레이아웃, 필터 적용(단, 2차 창작이나 다시 그리기·수정은 불가), 개인 소장, 작가 표기와 함께 온라인 공개가 가능합니다.

아래와 같은 요구가 있으신 경우, 정도에 따라 *1.5～*5의 별도 라이선스 가격으로 구매하실 수 있습니다:
・서명 없는 버전, 작가의 작품 공개 금지 요청, 행사 홍보, 인쇄 출력, 상품 제작 또는 상업적 이용, 2차 창작이나 다시 그리기·수정, 재판매 등.`,
  paymentTitle: "결제 방법",
  paymentText: `・대만 우체국 이체, 무카드·무통장 입금
・대만 기타 은행 이체
・대만 편의점 결제 코드
・PayPal (해외 결제 가능)
（수수료는 본인이 부담해 주세요.）`,
  notesTitle: "주의 사항",
  notesText: `계약 체결: 계약금 지불은 과정에 동의하고 계약이 성립된 것으로 간주되며, 저의 계약 위반이 아닌 한 환불되지 않습니다.
R15, R18(유혈, 성적 표현 등 기타 요구)이 필요한 경우 추가 요금이 부과됩니다.
일반 대기 순서에 맞출 수 없어 일찍 작업을 시작해야 하는 경우는 모두 긴급 의뢰로 간주되며, 긴급도에 따라 *1.5～*3의 추가 요금이 부과됩니다.
작업 기간은 복잡도에 따라 시작 안내 시점부터 약 2～15 영업일입니다. 순서가 앞당겨지거나 늦춰지는 경우 사전에 알려드립니다.
성인 의뢰만 받으며, 미성년자는 보호자를 통해 의뢰해 주세요. 경제 능력을 스스로 고려해 주세요.`,
  pricingNotes: [
    "개인 소장 라이선스 시작 가격입니다(NT$). 기타 라이선스는 아래 안내를 참고해 주세요.",
    "모든 항목은 의상 설정과 동작 복잡도에 따라 추가 요금이 부과됩니다.",
    "채색 항목의 배경과 빛·그림자는 별도 요금입니다.",
  ],
  categoryNames: {
    1: "선화", 2: "포인트 컬러", 3: "컬러 스케치", 4: "밑색", 5: "일반 채색",
    6: "정밀 채색", 7: "리얼 페인팅", 8: "SD 캐릭터", 9: "눈 클로즈업",
    10: "손 클로즈업", 11: "특수 요청",
  },
  categoryDescriptions: {
    1: "순수 선화, 채색 없음",
    2: "간단한 그레이스케일 채색에 눈, 액세서리 등 포인트 부분에 단색 강조",
    3: "풀컬러 채색, 거친 선과 색 번짐 있음. 간단한 배경 일러스트에 적합",
    4: "정밀 선화에 색 블록 채우기, 얼굴만 간단히 채색. 캐릭터 설정 자료, 삼면도 등에 적합",
    5: "정밀 선화, 간단한 채색. 담백한 분위기의 캐릭터 전신 일러스트에 적합",
    6: "정밀 선화, 질감과 빛·그림자를 강조한 정밀 채색. 프로필 이미지, 정교한 일러스트에 적합",
    7: "선화 없음, 질감과 빛·그림자를 강조한 페인팅. 프로필 이미지, 정교한 일러스트에 적합",
    8: "다양한 등신 비율 선택 가능. 표정 스티커 제작에 적합",
    9: "눈 클로즈업으로 캐릭터의 표정과 감정 전달. 캐릭터 설정 자료에도 적합",
    10: "",
    11: "R15, R18 등(유혈, 노출, 성적 표현, 기괴한 주제 등)은 사전에 알려주시고 상담해 주세요",
  },
  pricingGroups: [
    { name: "선화", description: "순수 선화, 채색 없음", items: [{ label: "흉상" }, { label: "반신" }, { label: "전신" }] },
    { name: "포인트 컬러", description: "간단한 그레이스케일 채색에 눈, 액세서리 등 포인트 부분에 단색 강조", items: [{ label: "흉상" }, { label: "반신" }, { label: "전신" }] },
    { name: "컬러 스케치", description: "풀컬러 채색, 거친 선과 색 번짐 있음", items: [{ label: "흉상", note: "손 미포함" }, { label: "반신" }, { label: "전신" }] },
    { name: "밑색", description: "정밀 선화에 색 블록 채우기, 얼굴만 간단히 채색", items: [{ label: "흉상", note: "손 미포함" }, { label: "반신" }, { label: "전신" }] },
    { name: "일반 채색", description: "정밀 선화, 간단한 채색", items: [{ label: "프로필 아이콘" }, { label: "흉상", note: "손 미포함" }, { label: "반신" }, { label: "전신" }] },
    { name: "정밀 채색", description: "정밀 선화, 질감과 빛·그림자를 강조한 정밀 채색", items: [{ label: "프로필 아이콘" }, { label: "흉상", note: "손 미포함" }, { label: "반신" }, { label: "전신" }] },
    { name: "리얼 페인팅", description: "선화 없음, 질감과 빛·그림자를 강조한 페인팅", items: [{ label: "프로필 아이콘" }, { label: "흉상", note: "손 미포함" }, { label: "반신" }, { label: "전신" }] },
    { name: "SD 캐릭터", description: "등신 비율별, 표정 스티커", items: [{ label: "2등신" }, { label: "2.5등신" }, { label: "표정 스티커(반신)" }] },
    { name: "눈 클로즈업", description: "한 쌍", items: [{ label: "포인트 컬러" }, { label: "정밀 채색", note: "머리카락 포함" }, { label: "리얼 페인팅", note: "머리카락·빛 포함" }] },
    { name: "손 클로즈업", description: "한 손, 손목까지", items: [{ label: "선화" }, { label: "일반 채색" }, { label: "정밀 채색" }, { label: "리얼 페인팅" }] },
    { name: "특수 요청", description: "R15, R18 등(유혈, 노출, 성적 표현, 기괴한 주제 등)은 사전에 상담해 주세요", items: [{ label: "요구 정도에 따라 추가 요금" }] },
    {
      name: "캐릭터 디자인",
      description: "캐릭터 스타일링과 의상 디자인, 전신 일러스트 포함",
      items: [{ label: "밑색" }, { label: "일반 채색" }, { label: "정밀 채색" }, { label: "리얼 페인팅" }],
      note: "실제 금액은 정밀도, 의상 복잡도, 신체 범위 등 조건에 따라 조정됩니다.",
    },
  ],
  priceFrom: (p) => `${p}부터`,
  priceAsk: "상담",
  countBadge: (n) => `${n}점`,
  categoryAria: (name) => `${name}, 탭하여 작품 보기`,
  sensitive: "민감한 콘텐츠",
  sensitiveAria: (name) => `${name}(민감한 콘텐츠)`,
  tapToReveal: "탭하여 표시",
  loading: "이미지 불러오는 중…",
  loadFailed: "이미지를 불러오지 못했습니다",
  tapToReload: "탭하여 다시 불러오기",
  close: "닫기",
  back: "작품 목록으로 돌아가기",
  previewHint: "작품을 탭하면 크게 볼 수 있습니다",
  artworkAria: (name) => `${name}, 탭하여 크게 보기`,
  prev: "이전 작품",
  next: "다음 작품",
  goCommission: "의뢰서로 이동",
  commissionButton: "의뢰서",
  commissionButtonChar: "의",
  contactAria: "연락처",
  copyright: "본 사이트의 작품을 무단으로 전재, 복제하거나 상업적으로 이용하지 마세요.",
  emphasisKeywords: [
    "미성년자는 보호자를 통해 의뢰해 주세요", "계약금 지불은 과정에 동의하고 계약이 성립된 것으로 간주되며",
    "2차 창작이나 다시 그리기·수정은 불가", "【확정 가격】에서 【계약금】", "JPG 파일(전자 워터마크 포함)",
    "약 2～15 영업일", "서명 또는 워터마크", "재판매하거나", "수수료는 본인이 부담해 주세요",
    "서명 없는 버전", "작품 공개 금지", "R15, R18", "*1.5～*5", "*1.5～*3", "개인 소장 라이선스",
    "모든 권리", "동의 없이", "작가 표기", "상업적 이용", "환불되지 않습니다", "추가 요금",
    "큰 변경은 추가 요금이 발생할 수 있습니다", "의상 설정과 동작 복잡도에 따라 추가 요금이 부과됩니다",
    "배경과 빛·그림자는 별도 요금입니다", "정밀도", "의상 복잡도", "신체 범위",
    "의뢰서를 작성해 주세요", "예상 가격", "무료입니다", "수정은 제공되지 않습니다",
    "확정 가격", "PNG 대형 이미지", "성인 의뢰만", "50%", "긴급 의뢰", "재판매",
  ],
  rateNote: (date) =>
    `환산 가격은 참고 환율${date ? `(${date})` : ""} 기준의 예상 금액이며, 실제 결제는 NT$(신대만달러)로 이루어집니다.`,
};

export const portfolioTexts: Record<PortfolioLang, PortfolioTexts> = { zh, en, ja, ko };
