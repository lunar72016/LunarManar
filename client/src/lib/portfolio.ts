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
  { id: 1, name: "黑白線稿", description: "純線稿漫畫，無上色", isSensitive: false, coverUrl: img(2, 640) },
  { id: 2, name: "重點色", description: "簡單灰階上色，在眼睛、飾品或其他重點小物加做單色點綴", isSensitive: false, coverUrl: img(4, 640) },
  { id: 3, name: "塗鴉", description: "全彩上色，會有雜線、溢色，可用於繪製簡單背景的插畫", isSensitive: false, coverUrl: img(6, 640) },
  { id: 4, name: "鋪色", description: "精稿填色塊，僅臉部簡單上色，適用於製作人物設定、三視圖等", isSensitive: false, coverUrl: img(8, 640) },
  { id: 5, name: "一般平塗", description: "精稿，簡單上色，適用於繪製淡雅風格的人物立繪", isSensitive: false, coverUrl: img(10, 640) },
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
];
