// 作品集資料：圖片不放在 GitHub 專案內，全部放在 Cloudinary 圖床載入。
// 之後更新作品時，先把圖片上傳到 Cloudinary（folder: portfolio），再改這個檔案的清單。
const CLOUDINARY_BASE = "https://res.cloudinary.com/bbvd3eqz/image/upload";

const img = (artworkId: number, width: number) =>
  `${CLOUDINARY_BASE}/w_${width},c_limit,f_auto,q_auto/portfolio/artwork-${artworkId}.jpg`;

/** 首頁頭像與主視覺（同樣放 Cloudinary，不進 repo）。 */
export const portfolioAvatarUrl = `${CLOUDINARY_BASE}/w_480,h_480,c_fill,g_face,f_auto,q_auto/portfolio/avatar.jpg`;
export const portfolioHeroUrl = `${CLOUDINARY_BASE}/w_900,c_limit,f_auto,q_auto/portfolio/hero-ling.jpg`;

export interface PortfolioCategory {
  id: number;
  name: string;
  description: string;
  isSensitive: boolean;
  coverUrl: string;
}

export interface PortfolioArtwork {
  id: number;
  categoryId: number;
  title: string;
  description: string;
  imageUrl: string;
  thumbUrl: string;
  width: number;
  height: number;
  isSensitive: boolean;
}

export const portfolioSettings = {
  artistName: "柳慕縈｜插畫設計",
  tagline: "插畫 | 人像 | 角色設計",
  statusText: "委託受付中",
  termsIntro:
    "以下包含計費方式及版權歸屬等重要聲明。\n請先閱讀完整內容，同意後才進行委託。",
  processText: `投單及內容討論
請先填寫委託單，收到訂單後，會向您了解您的詳細需求，討論結束後會先給出預估價格。

預付訂金
您需要先支付預估價格的50%作為訂金。收到款項後才會正式進入排單，並開始繪製草稿。

草稿及定價
此階段需來回討論，細節可免費修改（大幅改動會酌量加價）。確認無誤後給出定價。

支付尾款
尾款金額為【定價】扣除【訂金】。確認收到款項後即開始繪製。

完稿確認
完稿返圖。若非我方明顯失誤，則不提供修改。

成品寄出
寄出方式為電子檔。會提供PNG大圖，以及JPG檔（有電子水印）。如需公布於公開平台，請使用JPG檔。`,
  licenseText: `平台上之報價為授權個人收藏使用之價格：
・本人保有對作品之一切權利。但保證自我規範不將作品轉售或未經同意投稿於任何比賽。
・委託人所獲得的作品上會有簽名或浮水印（以不妨礙畫面為準）。
・您可以將作品裁切、排版、套用濾鏡（但不能進行二次創作或重繪修改）、用於個人收藏、公開於網路並標明繪師。

如您有以下需求，可另以其他授權方案之價格進行購買，價格將視需求程度 *1.5～*5：
・需要無簽名版本、要求繪師不可公開作品、活動宣傳、輸出印製、製成商品或用於商業行為、進行二次創作或重繪修改、轉售等。`,
  paymentText: `・郵局轉帳、無卡、無摺存款
・其他銀行轉帳
・超商代碼
・PayPal
（請自行負擔手續費。）`,
  notesText: `契約訂定：支付訂金視為同意流程並建立契約，除非我方違約，否則不予退還。
如需 R15、R18（如血腥、色情、任何其他需求），將酌收額外費用。
只要無法配合正常排單時間，需要繪師提早開始繪製者，皆算急單，需額外加價，價格視緊急程度 *1.5～*3。
工期視複雜度而定，自通知開始繪製起算，約 2～15 個工作日。排單時間若延遲或提前都會提前告知，善盡告知之義務。
僅接受已成年者之委託，未成年者請由監護人協助委託，請自行衡量經濟能力。`,
};

export const portfolioCategories: PortfolioCategory[] = [
  { id: 1, name: "黑白線稿", description: "純線稿漫畫，無上色", isSensitive: false, coverUrl: img(23, 640) },
  { id: 2, name: "重點色", description: "簡單灰階上色，在眼睛、飾品或其他重點小物加做單色點綴", isSensitive: false, coverUrl: img(4, 640) },
  { id: 3, name: "塗鴉", description: "全彩上色，會有雜線、溢色，可用於繪製簡單背景的插畫", isSensitive: false, coverUrl: img(6, 640) },
  { id: 4, name: "鋪色", description: "精稿填色塊，僅臉部簡單上色，適用於製作人物設定、三視圖等", isSensitive: false, coverUrl: img(8, 640) },
  { id: 5, name: "一般上色", description: "精稿，簡單上色，適用於繪製淡雅風格的人物立繪", isSensitive: false, coverUrl: img(10, 640) },
  { id: 6, name: "精緻上色", description: "精稿，精緻上色，強調材質與光影，適合頭貼、精美插畫", isSensitive: false, coverUrl: img(12, 640) },
  { id: 7, name: "寫實厚塗", description: "無線稿，厚塗，強調材質與光影，適合頭貼、精美插畫", isSensitive: false, coverUrl: img(14, 640) },
  { id: 8, name: "Q版", description: "可選擇不同頭身比例，可用於繪製表情貼圖", isSensitive: false, coverUrl: img(16, 640) },
  { id: 9, name: "眼睛條", description: "眼睛特寫，傳達角色神情與情緒，也適用於人物設定圖", isSensitive: false, coverUrl: img(18, 640) },
  { id: 10, name: "手部特寫", description: "", isSensitive: false, coverUrl: img(20, 640) },
  { id: 11, name: "特殊需求", description: "R15、R18等，如血腥、裸露、色情、獵奇等，請提前告知並討論", isSensitive: true, coverUrl: img(22, 640) },
];

const artwork = (
  id: number,
  categoryId: number,
  title: string,
  width: number,
  height: number,
  isSensitive = false,
): PortfolioArtwork => ({
  id,
  categoryId,
  title,
  description: "",
  // 燈箱大圖用 w_1200：手機與桌機燈箱寬度都夠清晰，檔案比 w_1600 小、載入快。
  imageUrl: img(id, 1200),
  thumbUrl: img(id, 640),
  width,
  height,
  isSensitive,
});

/**
 * 價目表（來源：Wix 價目表頁，2026-12-31 核對）。
 * 價格為個人收藏授權起價（NT$）；starting 為 true 表示「起」，
 * Wix 未標 up 的項目（眼睛條、手部特寫）不加「起」；price 為 null 表示洽談。
 * 之後改價只改這裡。
 */
export interface PortfolioPriceItem {
  label: string;
  price: number | null;
  starting: boolean;
  note?: string;
}

export interface PortfolioPriceGroup {
  name: string;
  description: string;
  items: PortfolioPriceItem[];
  /** 卡片下方提醒文字（選填）。 */
  note?: string;
}

export const portfolioPricingNotes: string[] = [
  "以下為個人收藏授權之起價，其他授權方案請見授權說明。",
  "所有項目皆依服飾設定及動作複雜度加價。",
  "上色項目的背景及光影另外計價。",
];

export const portfolioPricing: PortfolioPriceGroup[] = [
  {
    name: "黑白線稿",
    description: "純線稿，無上色",
    items: [
      { label: "胸像", price: 400, starting: true },
      { label: "半身", price: 700, starting: true },
      { label: "全身", price: 1200, starting: true },
    ],
  },
  {
    name: "重點色",
    description: "簡單灰階上色，在眼睛、飾品或其他重點小物加做單色點綴",
    items: [
      { label: "胸像", price: 500, starting: true },
      { label: "半身", price: 800, starting: true },
      { label: "全身", price: 1400, starting: true },
    ],
  },
  {
    name: "塗鴉",
    description: "全彩上色，會有雜線、溢色",
    items: [
      { label: "胸像", price: 800, starting: true, note: "不含手" },
      { label: "半身", price: 1200, starting: true },
      { label: "全身", price: 1600, starting: true },
    ],
  },
  {
    name: "鋪色",
    description: "精稿填色塊，僅臉部簡單上色",
    items: [
      { label: "胸像", price: 800, starting: true, note: "不含手" },
      { label: "半身", price: 1400, starting: true },
      { label: "全身", price: 1800, starting: true },
    ],
  },
  {
    name: "一般上色",
    description: "精稿，簡單上色",
    items: [
      { label: "頭貼", price: 1000, starting: true },
      { label: "胸像", price: 1200, starting: true, note: "不含手" },
      { label: "半身", price: 1800, starting: true },
      { label: "全身", price: 2400, starting: true },
    ],
  },
  {
    name: "精緻上色",
    description: "精稿，精緻上色，強調材質與光影",
    items: [
      { label: "頭貼", price: 1200, starting: true },
      { label: "胸像", price: 1800, starting: true, note: "不含手" },
      { label: "半身", price: 3200, starting: true },
      { label: "全身", price: 4200, starting: true },
    ],
  },
  {
    name: "寫實厚塗",
    description: "無線稿，厚塗，強調材質與光影",
    items: [
      { label: "頭貼", price: 2200, starting: true },
      { label: "胸像", price: 2800, starting: true, note: "不含手" },
      { label: "半身", price: 4500, starting: true },
      { label: "全身", price: 6500, starting: true },
    ],
  },
  {
    name: "Q版",
    description: "分頭身比例、表情貼",
    items: [
      { label: "2頭身", price: 600, starting: true },
      { label: "2.5頭身", price: 800, starting: true },
      { label: "表情貼（半身）", price: 200, starting: true },
    ],
  },
  {
    name: "眼睛條",
    description: "一雙",
    items: [
      { label: "重點色", price: 500, starting: false },
      { label: "精緻上色", price: 800, starting: false, note: "含髮絲" },
      { label: "寫實厚塗", price: 1500, starting: false, note: "含髮絲光影" },
    ],
  },
  {
    name: "手部特寫",
    description: "單手至手腕",
    items: [
      { label: "線稿", price: 100, starting: false },
      { label: "一般上色", price: 300, starting: false },
      { label: "精緻上色", price: 500, starting: false },
      { label: "寫實厚塗", price: 800, starting: false },
    ],
  },
  {
    name: "特殊需求",
    description: "R15、R18等，如血腥、裸露、色情、獵奇等，請提前告知並討論",
    items: [{ label: "依需求程度酌收額外費用", price: null, starting: false }],
  },
  {
    name: "角色設計",
    description: "角色造型與服裝設計，含立繪",
    items: [
      { label: "鋪色", price: 2800, starting: true },
      { label: "一般上色", price: 3500, starting: true },
      { label: "精緻上色", price: 5200, starting: true },
      { label: "寫實厚塗", price: 7800, starting: true },
    ],
    note: "實際金額會根據精緻度、服裝複雜度、人體範圍等條件調整。",
  },
];

export const portfolioArtworks: PortfolioArtwork[] = [
  artwork(1, 1, "", 1583, 1583),
  artwork(2, 1, "", 855, 1600),
  artwork(3, 2, "", 1600, 1600),
  artwork(4, 2, "", 1600, 773),
  artwork(5, 3, "", 1101, 1600),
  artwork(6, 3, "小孔雀", 1331, 1600),
  artwork(7, 4, "", 1280, 1600),
  artwork(8, 4, "Cassy Agnes", 1086, 1600),
  artwork(9, 5, "", 1600, 1600),
  artwork(10, 5, "", 1280, 1600),
  artwork(11, 6, "", 1255, 1600),
  artwork(12, 6, "", 1600, 1280),
  artwork(13, 7, "", 1600, 1600),
  artwork(14, 7, "", 1024, 1280),
  artwork(15, 8, "唐槍", 1600, 1600),
  artwork(16, 8, "小孔雀狡詰", 1035, 1026),
  artwork(17, 9, "歐津恩", 1600, 750),
  artwork(18, 9, "Severina", 1600, 750),
  artwork(19, 10, "", 1067, 1600),
  artwork(20, 10, "", 1600, 1600),
  artwork(21, 11, "", 1460, 1230, true),
  artwork(22, 11, "", 1141, 1600, true),
  artwork(23, 1, "", 1080, 1019),
  artwork(24, 1, "", 1200, 1600),
  artwork(25, 1, "", 1600, 1429),
  artwork(26, 1, "百芊眠", 1216, 1600),
  artwork(27, 1, "百花離", 1237, 1600),
  artwork(28, 1, "", 1600, 1174),
  artwork(29, 1, "", 1200, 1600),
  artwork(30, 1, "", 1215, 1600),
  artwork(31, 2, "", 1600, 1066),
  artwork(33, 2, "", 1142, 1600),
  artwork(34, 2, "", 1600, 1600),
  artwork(35, 2, "", 1600, 1600),
  artwork(36, 2, "", 1322, 1600),
  artwork(37, 2, "", 1600, 873),
  artwork(38, 2, "", 1600, 1600),
  artwork(39, 2, "", 1600, 1280),
  artwork(41, 2, "", 1600, 1600),
  artwork(42, 2, "", 1223, 1600),
  artwork(43, 2, "", 1280, 1600),
  artwork(44, 2, "", 1280, 1600),
  artwork(45, 2, "", 899, 1600),
  artwork(46, 2, "", 1600, 1600),
  artwork(47, 2, "", 1484, 1600),
  artwork(48, 2, "", 1600, 1600),
  artwork(49, 2, "", 1402, 1600),
  artwork(50, 2, "", 1066, 1600),
  artwork(51, 3, "", 1600, 1600),
  artwork(52, 3, "", 1600, 1066),
  artwork(53, 3, "", 1600, 1066),
  artwork(54, 3, "", 1600, 1066),
  artwork(55, 3, "", 1142, 1600),
  artwork(56, 3, "", 1600, 1280),
  artwork(57, 3, "", 1600, 1600),
  artwork(58, 3, "", 1199, 1600),
  artwork(59, 3, "", 1100, 1600),
  artwork(60, 3, "", 1280, 1600),
  artwork(61, 3, "", 1600, 1600),
  artwork(62, 3, "", 1280, 1600),
  artwork(63, 3, "", 1280, 1600),
  artwork(64, 3, "", 1280, 1600),
  artwork(65, 3, "", 1600, 1280),
  artwork(66, 3, "", 1280, 1600),
  artwork(67, 3, "", 1280, 1600),
  artwork(68, 3, "", 1600, 1600),
  artwork(69, 3, "", 1599, 1600),
  artwork(70, 3, "", 1576, 1600),
  artwork(71, 3, "", 1066, 1600),
  artwork(72, 3, "", 1600, 1600),
  artwork(73, 3, "", 1283, 1600),
  artwork(74, 3, "", 1600, 1600),
  artwork(75, 3, "", 1200, 1600),
  artwork(76, 3, "", 1280, 1600),
  artwork(77, 3, "", 1280, 1600),
  artwork(78, 3, "", 1600, 1280),
  artwork(79, 3, "", 1600, 1600),
  artwork(80, 3, "", 1600, 1280),
  artwork(81, 3, "", 1600, 1280),
  artwork(82, 3, "", 1280, 1600),
  artwork(83, 3, "", 1600, 1600),
  artwork(84, 3, "", 1600, 1600),
  artwork(85, 2, "", 1600, 1280),
  artwork(86, 2, "", 1600, 1600),
  artwork(87, 2, "", 1600, 1600),
  artwork(88, 3, "", 1280, 1600),
  artwork(89, 4, "", 1085, 1600),
  artwork(90, 4, "", 1600, 1398),
  artwork(91, 4, "", 1272, 1600),
  artwork(92, 4, "", 1280, 1600),
  artwork(93, 4, "", 1280, 1600),
  artwork(94, 5, "", 1600, 800),
  artwork(95, 5, "", 1235, 1600),
  artwork(96, 5, "", 1142, 1600),
  artwork(97, 5, "", 1600, 1145),
  artwork(98, 5, "", 1174, 1600),
  artwork(99, 5, "", 1600, 1600),
  artwork(100, 5, "", 1280, 1600),
  artwork(101, 5, "", 1280, 1600),
  artwork(102, 5, "", 1280, 1600),
  artwork(103, 3, "", 1600, 1152),
  artwork(104, 5, "", 1317, 1600),
  artwork(105, 5, "", 1200, 1600),
  artwork(106, 5, "", 1600, 1600),
  artwork(107, 5, "", 1280, 1600),
  artwork(108, 5, "", 1280, 1600),
  artwork(109, 5, "", 1600, 1066),
  artwork(110, 5, "", 1600, 1600),
  artwork(111, 5, "", 1143, 1600),
  artwork(112, 5, "", 1215, 1600),
  artwork(113, 5, "", 1600, 1600),
  artwork(114, 5, "", 1588, 1600),
  artwork(115, 5, "", 1280, 1600),
  artwork(116, 5, "", 1280, 1600),
  artwork(117, 5, "", 1280, 1600),
  artwork(118, 5, "", 1600, 1600),
  artwork(119, 5, "", 1280, 1600),
  artwork(120, 5, "", 1600, 1072),
  artwork(121, 5, "", 1600, 1587),
  artwork(122, 5, "", 1280, 1600),
  artwork(123, 5, "", 1199, 1600),
  artwork(124, 5, "", 1600, 1600),
  artwork(125, 5, "", 1600, 1280),
  artwork(126, 5, "", 1600, 1066),
  artwork(127, 5, "", 1600, 1600),
  artwork(128, 5, "", 1600, 1600),
  artwork(129, 5, "", 1280, 1600),
  artwork(130, 5, "", 1102, 1148),
  artwork(131, 5, "", 1600, 1553),
  artwork(132, 5, "", 1600, 1553),
  artwork(133, 5, "", 1176, 1528),
  artwork(134, 5, "", 1600, 1600),
  artwork(135, 5, "", 1600, 1362),
  artwork(136, 5, "", 1600, 1600),
  artwork(137, 6, "", 1600, 1066),
  artwork(138, 6, "", 1600, 1066),
  artwork(139, 6, "", 1600, 1280),
  artwork(140, 6, "", 1280, 1600),
  artwork(141, 6, "", 1600, 1600),
  artwork(142, 6, "", 1200, 1600),
  artwork(143, 6, "", 1600, 1600),
  artwork(144, 6, "", 1600, 1200),
  artwork(145, 6, "", 1600, 1280),
  artwork(146, 6, "", 1600, 1022),
  artwork(147, 6, "", 1280, 1600),
  artwork(148, 7, "", 1131, 1600),
  artwork(149, 7, "", 1280, 1600),
  artwork(150, 7, "", 1600, 1600),
  artwork(151, 7, "", 1442, 1600),
  artwork(152, 7, "", 1600, 941),
  artwork(153, 7, "", 1600, 1600),
  artwork(154, 7, "", 1280, 1600),
  artwork(155, 7, "", 1200, 1600),
  artwork(156, 7, "", 1600, 1600),
  artwork(157, 7, "", 1199, 1600),
  artwork(158, 7, "", 1555, 1600),
  artwork(159, 7, "", 1142, 1600),
  artwork(160, 8, "", 1600, 1066),
  artwork(161, 8, "", 1600, 1600),
  artwork(162, 8, "", 770, 770),
  artwork(163, 8, "", 1600, 1600),
  artwork(164, 8, "", 1199, 1600),
  artwork(165, 8, "", 1600, 1600),
  artwork(166, 8, "", 1080, 1070),
  artwork(167, 8, "", 1600, 1600),
  artwork(168, 8, "", 712, 1600),
  artwork(169, 8, "", 1600, 1378),
  artwork(170, 8, "", 1287, 1600),
  artwork(171, 8, "", 1600, 1600),
  artwork(172, 10, "", 1600, 1600),
  artwork(173, 10, "", 1600, 1600),
  artwork(174, 9, "", 1600, 1600),
  artwork(175, 9, "", 1600, 1600),
  artwork(176, 9, "", 1600, 1280),
  artwork(177, 9, "", 1600, 1600),
  artwork(178, 9, "", 1066, 1600),
  artwork(179, 9, "", 1600, 1600),
  artwork(180, 9, "", 1600, 1600),
  artwork(181, 9, "", 1600, 1280),
  artwork(182, 3, "", 357, 727),
  artwork(183, 3, "", 1200, 1600),
  artwork(184, 11, "", 1066, 1600, true),
];
