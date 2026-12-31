// 作品集資料：圖片不放在 GitHub 專案內，全部連回 Muse 公開版載入。
// 之後更新作品時，改這個檔案的清單即可（圖片網址需先在 Muse 版公開）。
const IMAGE_BASE =
  "https://muse.ai/s/cha-hua-zuo-pin-wang-zhan-xqxz75wxy50xwx08/SeMWcw2BsUZt-4USKlqoG1Jb6Y8JYgx6TEDv3lEzDBM/blobs/";

const img = (file: string) => `${IMAGE_BASE}${file}`;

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
  processText: `內容討論
了解您的需求、想要的畫風以及預算範圍。討論結束後會先給出預估價格。

預付訂金
您需要先支付預估價格的50%作為訂金。收到款項後才會正式進入排單，並開始繪製草稿。

草稿及定價
此階段需來回討論，可免費修改。確認無誤後給出定價。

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
  { id: 1, name: "黑白線稿", description: "純線稿漫畫，無上色", isSensitive: false, coverUrl: img("YXJ0d29ya3MvMTc5ODY4Njg3Njg5MC05ZjducGttZS10aHVtYi5qcGc") },
  { id: 2, name: "重點色", description: "簡單灰階上色，在眼睛、飾品或其他重點小物加做單色點綴", isSensitive: false, coverUrl: img("YXJ0d29ya3MvMTc5ODY4Njg4NDU3NS02YXV6cm9vYy10aHVtYi5qcGc") },
  { id: 3, name: "塗鴉", description: "全彩上色，會有雜線、溢色，可用於繪製簡單背景的插畫", isSensitive: false, coverUrl: img("YXJ0d29ya3MvMTc5ODY4Njg4NzkwMS1raWJvc3Zlay10aHVtYi5qcGc") },
  { id: 4, name: "鋪色", description: "精稿填色塊，僅臉部簡單上色，適用於製作人物設定、三視圖等", isSensitive: false, coverUrl: img("YXJ0d29ya3MvMTc5ODY4Njg5MTg4Ni16MDc1NWVucy10aHVtYi5qcGc") },
  { id: 5, name: "一般平塗", description: "精稿，簡單上色，適用於繪製淡雅風格的人物立繪", isSensitive: false, coverUrl: img("YXJ0d29ya3MvMTc5ODY4Njg5NDcwOS12Zjh1NWs4by10aHVtYi5qcGc") },
  { id: 6, name: "精緻上色", description: "精稿，精緻上色，強調材質與光影，適合頭貼、精美插畫", isSensitive: false, coverUrl: img("YXJ0d29ya3MvMTc5ODY4Njg5NjUyMC0yMHBuM3Q0ZS10aHVtYi5qcGc") },
  { id: 7, name: "寫實厚塗", description: "無線稿，厚塗，強調材質與光影，適合頭貼、精美插畫", isSensitive: false, coverUrl: img("YXJ0d29ya3MvMTc5ODY4Njg5OTg5NS0ydXd6dGdvdy10aHVtYi5qcGc") },
  { id: 8, name: "Q版", description: "可選擇不同頭身比例，可用於繪製表情貼圖", isSensitive: false, coverUrl: img("YXJ0d29ya3MvMTc5ODY4NjkwMjIxMS0xcGFwamNxZS10aHVtYi5qcGc") },
  { id: 9, name: "眼睛條", description: "眼睛特寫，傳達角色神情與情緒，也適用於人物設定圖", isSensitive: false, coverUrl: img("YXJ0d29ya3MvMTc5ODY4NjkwMzk2NC13ZGRqMms5by10aHVtYi5qcGc") },
  { id: 10, name: "手部特寫", description: "", isSensitive: false, coverUrl: img("YXJ0d29ya3MvMTc5ODY4NjkwNjc4MS1hbzJxM2d2YS10aHVtYi5qcGc") },
  { id: 11, name: "特殊需求", description: "R15、R18等，如血腥、裸露、色情、獵奇等，請提前告知並討論", isSensitive: true, coverUrl: img("YXJ0d29ya3MvMTc5ODY4NjkwODg5Mi1lanM4bnUwZC10aHVtYi5qcGc") },
];

const artwork = (
  id: number,
  categoryId: number,
  title: string,
  file: string,
  width: number,
  height: number,
  isSensitive = false,
): PortfolioArtwork => ({
  id,
  categoryId,
  title,
  description: "",
  imageUrl: img(`${file}.qcGc`),
  thumbUrl: img(`${file}10aHVtYi5qcGc`),
  width,
  height,
  isSensitive,
});

export const portfolioArtworks: PortfolioArtwork[] = [
  artwork(1, 1, "", "YXJ0d29ya3MvMTc5ODY4Njg3MzczMy13dDI2OTd6bC", 1583, 1583),
  artwork(2, 1, "", "YXJ0d29ya3MvMTc5ODY4Njg3Njg5MC05ZjducGttZS", 855, 1600),
  artwork(3, 2, "", "YXJ0d29ya3MvMTc5ODY4Njg4NDI3NS02YXV6cm9vYy", 1600, 1600),
  artwork(4, 2, "", "YXJ0d29ya3MvMTc5ODY4Njg4NDU3NS02YXV6cm9vYy", 1600, 773),
  artwork(5, 3, "", "YXJ0d29ya3MvMTc5ODY4Njg4NjIwMS1tYm9hdXQzcC", 1101, 1600),
  artwork(6, 3, "小孔雀", "YXJ0d29ya3MvMTc5ODY4Njg4NzkwMS1raWJvc3Zlay", 1331, 1600),
  artwork(7, 4, "", "YXJ0d29ya3MvMTc5ODY4Njg4OTg4Ny1lZHlpd295Yy", 1280, 1600),
  artwork(8, 4, "Cassy Agnes", "YXJ0d29ya3MvMTc5ODY4Njg5MTg4Ni16MDc1NWVucy", 1086, 1600),
  artwork(9, 5, "", "YXJ0d29ya3MvMTc5ODY4Njg5MzgzNC10dWNyaGY3dS", 1600, 1600),
  artwork(10, 5, "", "YXJ0d29ya3MvMTc5ODY4Njg5NDcwOS12Zjh1NWs4by", 1280, 1600),
  artwork(11, 6, "", "YXJ0d29ya3MvMTc5ODY4Njg5NTU4My1vYXg1czJscy", 1255, 1600),
  artwork(12, 6, "", "YXJ0d29ya3MvMTc5ODY4Njg5NjUyMC0yMHBuM3Q0ZS", 1600, 1280),
  artwork(13, 7, "", "YXJ0d29ya3MvMTc5ODY4Njg5ODcwNS0yNHFlOG16by", 1600, 1600),
  artwork(14, 7, "", "YXJ0d29ya3MvMTc5ODY4Njg5OTg5NS0ydXd6dGdvdy", 1024, 1280),
  artwork(15, 8, "唐槍", "YXJ0d29ya3MvMTc5ODY4NjkwMDc0MS1paTEzOGNzNi", 1600, 1600),
  artwork(16, 8, "小孔雀狡詰", "YXJ0d29ya3MvMTc5ODY4NjkwMjIxMS0xcGFwamNxZS", 1035, 1026),
  artwork(17, 9, "歐津恩", "YXJ0d29ya3MvMTc5ODY4NjkwMzAwOS1uems2cHN0by", 1600, 750),
  artwork(18, 9, "Severina", "YXJ0d29ya3MvMTc5ODY4NjkwMzk2NC13ZGRqMms5by", 1600, 750),
  artwork(19, 10, "", "YXJ0d29ya3MvMTc5ODY4NjkwNTIwNC15M3IxZnowby", 1067, 1600),
  artwork(20, 10, "", "YXJ0d29ya3MvMTc5ODY4NjkwNjc4MS1hbzJxM2d2YS", 1600, 1600),
  artwork(21, 11, "", "YXJ0d29ya3MvMTc5ODY4NjkwODA3NC1rYjVpanA1MC", 1460, 1230, true),
  artwork(22, 11, "", "YXJ0d29ya3MvMTc5ODY4NjkwODg5Mi1lanM4bnUwZC", 1141, 1600, true),
];
