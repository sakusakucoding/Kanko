/* =========================================================
   図鑑データ
   - wiki: 英語版Wikipedia記事名（写真取得用）
   - jaWiki: 日本語版Wikipedia記事名（写真のフォールバック）
   - spots: [緯度, 経度, 地点名] 代表的な観察エリアの目安
   ========================================================= */
window.SPECIES = [
  /* ---------------- 爬虫類 ---------------- */
  {
    id: "nihon-yamori", type: "reptile",
    name: "ニホンヤモリ", sci: "Gekko japonicus",
    wiki: "Gekko japonicus", jaWiki: "ニホンヤモリ",
    size: "全長 10〜14cm", season: "4〜10月（夜）",
    range: "本州・四国・九州",
    habitat: "民家の壁、窓の明かり、街灯まわり",
    desc: "「家守」の名のとおり、人家に寄り添って暮らすヤモリ。指先の趾下薄板でガラスにも張り付き、夜の窓辺で灯りに集まる虫を待ち伏せる。",
    tip: "夏の夜、明かりのついた窓や自販機の周りを探すと見つけやすい。",
    spots: [[35.68, 139.76, "東京都心"], [34.69, 135.50, "大阪市街"], [33.59, 130.40, "福岡市街"], [32.75, 129.87, "長崎市街"]]
  },
  {
    id: "nihon-tokage", type: "reptile",
    name: "ニホントカゲ", sci: "Plestiodon japonicus",
    wiki: "Plestiodon japonicus", jaWiki: "ニホントカゲ",
    size: "全長 16〜25cm", season: "4〜10月（日中）",
    range: "本州西部・四国・九州",
    habitat: "日当たりのよい石垣、草地、林縁",
    desc: "金属光沢のある体をもつトカゲ。幼体の尾は鮮やかなメタリックブルーで、成長とともに褐色へ変わる。東日本の個体群は別種ヒガシニホントカゲとされる。",
    tip: "晴れた午前中、石垣や土手で日光浴している個体を探そう。",
    spots: [[35.01, 135.77, "京都"], [34.40, 132.46, "広島"], [33.56, 133.53, "高知"], [31.60, 130.56, "鹿児島"]]
  },
  {
    id: "kanahebi", type: "reptile",
    name: "ニホンカナヘビ", sci: "Takydromus tachydromoides",
    wiki: "Takydromus tachydromoides", jaWiki: "ニホンカナヘビ",
    size: "全長 16〜27cm", season: "3〜11月（日中）",
    range: "北海道〜九州",
    habitat: "草むら、公園の植え込み、畑の周り",
    desc: "全長の約3分の2を占める長い尾が特徴の日本固有種。ザラついたウロコと乾いた質感で、トカゲよりも素朴な印象。都市の公園でも出会える身近な爬虫類。",
    tip: "草むらの縁を静かに歩くと、カサカサと逃げる音で居場所がわかる。",
    spots: [[43.06, 141.35, "札幌近郊"], [38.27, 140.87, "仙台"], [35.66, 139.37, "東京・多摩"], [35.18, 136.91, "名古屋"], [32.80, 130.71, "熊本"]]
  },
  {
    id: "aodaisho", type: "reptile",
    name: "アオダイショウ", sci: "Elaphe climacophora",
    wiki: "Japanese rat snake", jaWiki: "アオダイショウ",
    size: "全長 100〜200cm", season: "4〜10月",
    range: "北海道〜九州",
    habitat: "里山、農村の家屋、石垣、樹上",
    desc: "本土で最大級のヘビ。無毒でおとなしく、ネズミを捕らえることから「家の守り神」として大切にされてきた。木登りも得意。",
    tip: "古い農家の納屋や神社の石垣周辺が狙い目。触らずに観察を。",
    spots: [[41.77, 140.73, "函館"], [36.65, 138.18, "長野"], [34.68, 135.83, "奈良"], [31.91, 131.42, "宮崎"]]
  },
  {
    id: "shimahebi", type: "reptile",
    name: "シマヘビ", sci: "Elaphe quadrivirgata",
    wiki: "Elaphe quadrivirgata", jaWiki: "シマヘビ",
    size: "全長 80〜150cm", season: "4〜10月（日中）",
    range: "北海道〜九州",
    habitat: "田んぼ、河川敷、草原",
    desc: "4本の黒い縦縞がトレードマーク。カエルやトカゲ、ときにヘビまで食べる。全身が黒い「カラスヘビ」と呼ばれる黒化型も知られる。",
    tip: "初夏の田んぼのあぜ道。カエルが多い場所にはシマヘビも多い。",
    spots: [[37.92, 139.04, "新潟平野"], [34.66, 133.92, "岡山"], [33.84, 132.77, "愛媛・松山"]]
  },
  {
    id: "mamushi", type: "reptile", danger: true,
    name: "ニホンマムシ", sci: "Gloydius blomhoffii",
    wiki: "Gloydius blomhoffii", jaWiki: "ニホンマムシ",
    size: "全長 40〜65cm", season: "4〜10月（夕方〜夜）",
    range: "北海道〜九州",
    habitat: "沢沿い、林床、田んぼの水路",
    desc: "太く短い体に銭形模様をもつ毒ヘビ。胎生で、夏の終わりに子ヘビを産む。待ち伏せ型で動かないことが多く、踏まないよう注意が必要。",
    tip: "沢沿いの山道ではサンダル厳禁。見つけたら距離をとって観察を。",
    spots: [[43.77, 142.37, "旭川近郊"], [36.75, 139.60, "日光"], [33.73, 135.38, "和歌山・紀南"], [33.24, 131.61, "大分"]]
  },
  {
    id: "yamakagashi", type: "reptile", danger: true,
    name: "ヤマカガシ", sci: "Rhabdophis tigrinus",
    wiki: "Rhabdophis tigrinus", jaWiki: "ヤマカガシ",
    size: "全長 70〜150cm", season: "4〜10月（日中）",
    range: "本州・四国・九州",
    habitat: "水田、湿地、川辺",
    desc: "赤と黒の斑紋が美しいが、奥歯と首の頸腺に毒をもつ。性格はおとなしいものの、咬まれると重症化することがあるため絶対に手を出さないこと。",
    tip: "カエルを追って水辺に現れる。地域により体色が大きく異なる。",
    spots: [[36.34, 140.45, "茨城・水戸"], [35.03, 134.83, "兵庫・播磨"], [33.25, 130.30, "佐賀平野"]]
  },
  {
    id: "habu", type: "reptile", danger: true,
    name: "ハブ", sci: "Protobothrops flavoviridis",
    wiki: "Protobothrops flavoviridis", jaWiki: "ハブ",
    size: "全長 100〜220cm", season: "通年（特に4〜11月の夜）",
    range: "奄美群島・沖縄諸島",
    habitat: "森林、石垣、サトウキビ畑",
    desc: "南西諸島を代表する大型の毒ヘビ。頭部のピット器官で獲物の熱を感知する。夜行性で、夜の森や集落の石垣で出会うことがある。",
    tip: "夜間の観察は必ず現地ガイド付きで。長靴とライトは必須。",
    spots: [[28.38, 129.49, "奄美大島"], [27.77, 128.96, "徳之島"], [26.70, 128.18, "沖縄・やんばる"]]
  },
  {
    id: "ishigame", type: "reptile", status: "準絶滅危惧",
    name: "ニホンイシガメ", sci: "Mauremys japonica",
    wiki: "Japanese pond turtle", jaWiki: "ニホンイシガメ",
    size: "甲長 13〜20cm", season: "4〜10月",
    range: "本州・四国・九州（日本固有種）",
    habitat: "山間の渓流、ため池、水田の水路",
    desc: "日本にしかいない固有のカメ。甲羅の後ろ縁がギザギザしているのが特徴。外来種のアカミミガメとの競合や開発で数を減らしている。",
    tip: "晴れた日の岩の上で甲羅干しをする姿を、双眼鏡でそっと探そう。",
    spots: [[35.10, 136.05, "滋賀・琵琶湖周辺"], [35.40, 140.20, "千葉・房総"], [33.40, 130.70, "福岡・筑後"]]
  },
  {
    id: "akaumigame", type: "reptile", status: "絶滅危惧IB類",
    name: "アカウミガメ", sci: "Caretta caretta",
    wiki: "Loggerhead sea turtle", jaWiki: "アカウミガメ",
    size: "甲長 70〜100cm", season: "5〜8月（産卵期・夜）",
    range: "本州太平洋岸〜南西諸島の砂浜",
    habitat: "外洋、産卵期は砂浜",
    desc: "北太平洋で唯一の主要な産卵地が日本の砂浜。屋久島の永田浜は国内最大級の上陸数を誇り、ラムサール条約湿地にも登録されている。",
    tip: "産卵観察は地元の保護団体のルールに従って。ライトや撮影は厳禁の場合も。",
    spots: [[30.40, 130.43, "屋久島・永田浜"], [34.60, 138.22, "静岡・御前崎"], [33.76, 135.31, "和歌山・みなべ"]]
  },
  {
    id: "aoumigame", type: "reptile", status: "絶滅危惧II類",
    name: "アオウミガメ", sci: "Chelonia mydas",
    wiki: "Green sea turtle", jaWiki: "アオウミガメ",
    size: "甲長 80〜100cm", season: "通年（産卵は5〜8月）",
    range: "小笠原諸島・南西諸島",
    habitat: "サンゴ礁、海草藻場",
    desc: "成長すると海草や藻を食べる草食のウミガメ。脂肪が緑色を帯びることが名前の由来。小笠原は日本最大のアオウミガメ産卵地。",
    tip: "シュノーケリングで出会えることも。追いかけず、触れないのがマナー。",
    spots: [[27.07, 142.21, "小笠原・父島"], [26.20, 127.30, "慶良間諸島"], [24.34, 124.16, "石垣島"]]
  },
  {
    id: "kinobori", type: "reptile",
    name: "キノボリトカゲ", sci: "Diploderma polygonatum",
    wiki: "Diploderma polygonatum", jaWiki: "キノボリトカゲ",
    size: "全長 20〜25cm", season: "3〜11月（日中）",
    range: "奄美群島・沖縄諸島・先島諸島",
    habitat: "森林の樹幹、公園の木",
    desc: "日本に分布する唯一のアガマ科のトカゲ。木の幹に垂直に張り付き、頭を上下させるディスプレイを行う。体色を緑から褐色に変化させられる。",
    tip: "木の幹を目線の高さでゆっくり見ていくと、擬態した姿が浮かび上がる。",
    spots: [[28.30, 129.40, "奄美大島"], [26.73, 128.22, "沖縄・やんばる"], [24.40, 124.20, "石垣島"]]
  },
  {
    id: "kishinoue", type: "reptile", status: "天然記念物",
    name: "キシノウエトカゲ", sci: "Plestiodon kishinouyei",
    wiki: "Plestiodon kishinouyei", jaWiki: "キシノウエトカゲ",
    size: "全長 30〜40cm", season: "4〜10月（日中）",
    range: "宮古諸島・八重山諸島",
    habitat: "海岸近くの草地、畑の周り",
    desc: "日本最大のトカゲ。オスは繁殖期に頬が赤く染まる。国の天然記念物に指定されており、捕獲は禁止されている。",
    tip: "日中の農道や草地で、素早く横切る大きなトカゲがいたらこの種かも。",
    spots: [[24.80, 125.28, "宮古島"], [24.45, 124.20, "石垣島"], [24.32, 123.82, "西表島"]]
  },
  {
    id: "semaru", type: "reptile", status: "天然記念物",
    name: "セマルハコガメ", sci: "Cuora flavomarginata",
    wiki: "Yellow-margined box turtle", jaWiki: "セマルハコガメ",
    size: "甲長 12〜17cm", season: "4〜10月（雨上がり）",
    range: "石垣島・西表島",
    habitat: "湿った森林、沢沿いの林床",
    desc: "ドーム状の甲羅と、腹甲を閉じて完全に身を守れる「蝶番」をもつ陸生のカメ。国内では八重山にのみ分布する天然記念物。",
    tip: "雨上がりの林道でゆっくり歩いている姿に出会えることがある。",
    spots: [[24.42, 124.15, "石垣島"], [24.30, 123.85, "西表島"]]
  },

  /* ---------------- 両生類 ---------------- */
  {
    id: "osansho", type: "amphibian", status: "特別天然記念物",
    name: "オオサンショウウオ", sci: "Andrias japonicus",
    wiki: "Japanese giant salamander", jaWiki: "オオサンショウウオ",
    size: "全長 30〜150cm", season: "通年（繁殖期は8〜9月）",
    range: "岐阜県以西の本州・四国・九州の一部",
    habitat: "山間部のきれいな河川の上〜中流",
    desc: "世界最大級の両生類で「生きた化石」とも呼ばれる。国の特別天然記念物。夜行性で、川底の岩穴に潜み、近づいた魚やサワガニを一瞬で吸い込む。",
    tip: "夜の清流でライトを水面に。各地の観察会への参加がおすすめ。",
    spots: [[35.08, 133.75, "岡山・真庭"], [35.30, 133.43, "鳥取・日野川"], [34.59, 136.10, "三重・赤目"], [35.30, 134.60, "兵庫・但馬"], [34.70, 132.30, "広島・北広島"]]
  },
  {
    id: "akahara", type: "amphibian", status: "準絶滅危惧",
    name: "アカハライモリ", sci: "Cynops pyrrhogaster",
    wiki: "Japanese fire belly newt", jaWiki: "アカハライモリ",
    size: "全長 8〜13cm", season: "4〜10月",
    range: "本州・四国・九州（日本固有種）",
    habitat: "水田、湿地、山間の池や水路",
    desc: "背は黒く、お腹は燃えるような赤。この配色は毒をもつことを示す警告色。高い再生能力をもち、手足や目まで再生できることで研究対象にもなっている。",
    tip: "水路の底をのぞき込み、息継ぎに浮上する姿を待とう。触った後は手を洗うこと。",
    spots: [[38.40, 140.70, "宮城・蔵王山麓"], [36.40, 139.00, "群馬"], [35.10, 135.60, "京都・丹波"], [32.90, 129.95, "長崎"]]
  },
  {
    id: "hakone", type: "amphibian",
    name: "ハコネサンショウウオ", sci: "Onychodactylus japonicus",
    wiki: "Onychodactylus japonicus", jaWiki: "ハコネサンショウウオ",
    size: "全長 12〜19cm", season: "5〜10月（夜）",
    range: "東北南部〜中部地方の山地",
    habitat: "冷たく澄んだ源流域",
    desc: "肺をもたず、皮膚呼吸だけで生きるサンショウウオ。冷たい源流に暮らし、幼生は指先に黒い爪をもつ。細長い尾と背中の金色の帯が美しい。",
    tip: "源流の苔むした沢で、雨の夜にだけ姿を見せることが多い。",
    spots: [[35.23, 139.02, "箱根"], [35.80, 139.10, "奥多摩"], [37.02, 139.38, "福島・檜枝岐"]]
  },
  {
    id: "ezosansho", type: "amphibian",
    name: "エゾサンショウウオ", sci: "Hynobius retardatus",
    wiki: "Hynobius retardatus", jaWiki: "エゾサンショウウオ",
    size: "全長 11〜20cm", season: "4〜6月（繁殖期）",
    range: "北海道（日本固有種）",
    habitat: "森林の池、湿原の水たまり",
    desc: "北海道だけに分布するサンショウウオ。雪解けとともに池に集まり、バナナ状の卵のうを産む。幼生の頭が大きくなり共食いする「頭でっかち型」が知られる。",
    tip: "雪解け直後の森の池で、水中の卵のうを探すと見つけやすい。",
    spots: [[43.00, 141.30, "札幌・野幌"], [43.10, 144.30, "釧路湿原周辺"], [43.80, 142.40, "旭川"]]
  },
  {
    id: "iboimori", type: "amphibian", status: "絶滅危惧II類",
    name: "イボイモリ", sci: "Echinotriton andersoni",
    wiki: "Echinotriton andersoni", jaWiki: "イボイモリ",
    size: "全長 13〜19cm", season: "11〜5月（雨の夜）",
    range: "奄美大島・徳之島・沖縄島など",
    habitat: "常緑広葉樹林の林床",
    desc: "ゴツゴツしたイボが並ぶ、古代を思わせる風貌のイモリ。危険を感じると肋骨の先端を皮膚から突き出して身を守る。保護の対象として捕獲が禁止されている。2022年には奄美大島・徳之島の集団が沖縄島とは別種に分けられた。",
    tip: "冬場の雨の夜、林道の路肩をゆっくり歩く姿が見られる。",
    spots: [[28.30, 129.40, "奄美大島"], [27.80, 128.95, "徳之島"], [26.75, 128.25, "沖縄・やんばる"]]
  },
  {
    id: "amagaeru", type: "amphibian",
    name: "ニホンアマガエル", sci: "Dryophytes japonicus",
    wiki: "Japanese tree frog", jaWiki: "ニホンアマガエル",
    size: "体長 2〜4.5cm", season: "4〜10月",
    range: "北海道〜九州（全国）",
    habitat: "田んぼ、庭木、公園",
    desc: "日本で最も身近なカエル。周囲に合わせて緑から灰褐色へ体色を変える。雨の前によく鳴くことから「雨蛙」と呼ばれる。皮膚の分泌物は目に入ると痛むので注意。2025年には東日本の集団が別種ヒガシニホンアマガエル（Dryophytes leopardus）として記載され、日本爬虫両棲類学会の標準和名リストにも加わった（2種の境界は研究が続いている）。",
    tip: "梅雨時の田んぼは大合唱。葉の上でじっとする姿も愛らしい。",
    spots: [[43.05, 141.35, "札幌"], [35.70, 139.70, "東京"], [36.56, 136.65, "金沢"], [31.60, 130.55, "鹿児島"]]
  },
  {
    id: "tonosama", type: "amphibian", status: "準絶滅危惧",
    name: "トノサマガエル", sci: "Pelophylax nigromaculatus",
    wiki: "Black-spotted pond frog", jaWiki: "トノサマガエル",
    size: "体長 4〜9cm", season: "4〜9月",
    range: "本州（関東・仙台平野を除く）・四国・九州",
    habitat: "水田、水路、池沼",
    desc: "背中の中央に1本のラインが走る、田んぼの「殿様」。かつてはごく普通に見られたが、圃場整備により各地で数を減らしている。",
    tip: "あぜ道を歩くと水に飛び込む音が。水面から目だけ出している個体を探そう。",
    spots: [[35.00, 135.75, "京都盆地"], [34.70, 133.90, "岡山平野"], [33.55, 130.45, "福岡"], [37.90, 139.05, "新潟平野"]]
  },
  {
    id: "akagaeru", type: "amphibian",
    name: "ニホンアカガエル", sci: "Rana japonica",
    wiki: "Rana japonica", jaWiki: "ニホンアカガエル",
    size: "体長 3〜7cm", season: "2〜3月（産卵期）",
    range: "本州・四国・九州",
    habitat: "平地の水田、湿地、雑木林",
    desc: "早春、まだ寒い2月頃から田んぼに卵塊を産む「春告げガエル」。赤茶色の体とすらりとした脚が特徴。",
    tip: "冬の終わりの水田で、丸い卵塊を見つけたらこのカエルのサイン。",
    spots: [[35.60, 140.10, "千葉・下総"], [34.98, 138.38, "静岡"], [32.80, 130.70, "熊本"]]
  },
  {
    id: "ezoakagaeru", type: "amphibian",
    name: "エゾアカガエル", sci: "Rana pirica",
    wiki: "Rana pirica", jaWiki: "エゾアカガエル",
    size: "体長 4〜7cm", season: "4〜9月（繁殖は雪解け直後）",
    range: "北海道",
    habitat: "森林、湿原、池",
    desc: "学名の pirica はアイヌ語で「美しい」。雪解けとともに一斉に池に集まり、短期間で繁殖を終える。",
    tip: "4〜5月、雪解けの池で「キャラララ」という鳴き声を頼りに探そう。",
    spots: [[43.05, 141.33, "札幌"], [42.92, 143.20, "帯広"], [45.40, 141.70, "稚内"]]
  },
  {
    id: "hikigaeru", type: "amphibian",
    name: "ニホンヒキガエル", sci: "Bufo japonicus",
    wiki: "Japanese common toad", jaWiki: "ニホンヒキガエル",
    size: "体長 8〜17cm", season: "3〜10月（夜）",
    range: "本州・四国・九州",
    habitat: "林、公園、住宅地の庭",
    desc: "どっしりとした体の「ガマガエル」。耳腺から毒液を出して身を守る。春先には池に集まって「蛙合戦」と呼ばれる集団繁殖を行う。",
    tip: "雨上がりの夜、公園や寺社の境内をのっそり歩く姿に出会える。",
    spots: [[35.70, 139.70, "東京（アズマヒキガエル）"], [34.68, 135.83, "奈良"], [36.20, 137.97, "長野・松本"]]
  },
  {
    id: "moriao", type: "amphibian",
    name: "モリアオガエル", sci: "Zhangixalus arboreus",
    wiki: "Zhangixalus arboreus", jaWiki: "モリアオガエル",
    size: "体長 4〜8cm", season: "5〜7月（産卵期）",
    range: "本州・佐渡島（日本固有種）",
    habitat: "山地の森林と池",
    desc: "池の上に張り出した枝に、白い泡状の卵塊を産みつける樹上性のカエル。孵化したオタマジャクシは雨とともに池へ落ちる。福島県の平伏沼の繁殖地は天然記念物。",
    tip: "梅雨の森の池で、水面に張り出した枝の白い泡を探そう。",
    spots: [[39.70, 141.15, "岩手・盛岡"], [37.37, 140.83, "福島・平伏沼"], [35.20, 134.90, "兵庫・丹波"], [38.02, 138.37, "佐渡島"]]
  },
  {
    id: "schlegel", type: "amphibian",
    name: "シュレーゲルアオガエル", sci: "Zhangixalus schlegelii",
    wiki: "Zhangixalus schlegelii", jaWiki: "シュレーゲルアオガエル",
    size: "体長 3〜5.5cm", season: "4〜6月（繁殖期）",
    range: "本州・四国・九州（日本固有種）",
    habitat: "水田、湿地とその周辺の林",
    desc: "鮮やかな緑と金色の瞳をもつ美しいカエル。田んぼのあぜの土の中に泡状の卵塊を産む。「コロロ…」と転がるような声で鳴く。",
    tip: "アマガエルに似るが、目の後ろに黒い線がないのが見分けのポイント。",
    spots: [[36.56, 139.88, "栃木・宇都宮"], [35.05, 135.75, "京都・北山"], [31.55, 130.55, "鹿児島"]]
  },
  {
    id: "kajika", type: "amphibian",
    name: "カジカガエル", sci: "Buergeria buergeri",
    wiki: "Buergeria buergeri", jaWiki: "カジカガエル",
    size: "体長 4〜7cm", season: "4〜8月",
    range: "本州・四国・九州（日本固有種）",
    habitat: "山間の清流、河原",
    desc: "「フィフィフィ…」と鈴を転がすような美声で鳴くカエル。その声は古くから和歌に詠まれ、夏の渓流を彩る風物詩として親しまれてきた。",
    tip: "初夏の渓流の河原で、石の上から聞こえる声を探してみよう。",
    spots: [[34.37, 135.86, "奈良・吉野"], [35.80, 137.00, "岐阜・郡上"], [33.20, 132.90, "高知・四万十川"]]
  },
  {
    id: "ishikawa", type: "amphibian", status: "絶滅危惧IB類",
    name: "オキナワイシカワガエル", sci: "Odorrana ishikawae",
    wiki: "Odorrana ishikawae", jaWiki: "オキナワイシカワガエル",
    size: "体長 9〜12cm", season: "通年（繁殖は1〜4月）",
    range: "沖縄島北部（やんばる）",
    habitat: "山地の渓流沿いの森",
    desc: "緑の地に金色の斑紋が散る、「日本一美しいカエル」と称される種。やんばるの森の源流部にのみ生息し、沖縄県の天然記念物に指定されている。",
    tip: "観察はルールを守り、ガイドツアーを利用しよう。",
    spots: [[26.74, 128.21, "沖縄・やんばる"]]
  }
];

/* =========================================================
   施設データ（動物園・水族館・専門施設）
   - 2026年11月に各施設の公式サイト（動物一覧・展示案内・お知らせ）で確認した情報が中心
   - 公式に「展示休止中」とされている種は載せていない
   - 公式ページで最新の展示を確認できなかった施設は、note にその旨を書いている
   - species: 上の SPECIES の id
   ========================================================= */
window.FACILITIES = [
  {
    id: "asahiyama", kind: "zoo",
    name: "旭山動物園（両生類・は虫類舎）", pref: "北海道旭川市", lat: 43.7685, lng: 142.4799,
    species: ["ezosansho", "amagaeru", "ezoakagaeru", "hikigaeru", "ishigame", "aodaisho", "shimahebi", "mamushi"],
    note: "北海道の両生類・は虫類が中心。公式の「展示している動物」に載る種。ヒキガエルは道内では外来のアズマヒキガエル。冬はニホンアマガエル以外が見られると案内されている。"
  },
  {
    id: "maruyama", kind: "zoo",
    name: "札幌市円山動物園（は虫類・両生類館）", pref: "北海道札幌市", lat: 43.0517, lng: 141.3083,
    species: ["ezosansho", "amagaeru", "ezoakagaeru", "kanahebi", "aodaisho", "shimahebi", "mamushi"],
    note: "約70種450点を生息地ごとに展示し、「日本・温帯」のゾーンがある。公式の動物紹介（2025年10月更新）に載る種。バックヤードの「センターラボ」もガラス越しに見られる。"
  },
  {
    id: "snakecenter", kind: "special",
    name: "ジャパン・スネークセンター", pref: "群馬県太田市", lat: 36.3790, lng: 139.3190,
    species: ["habu", "mamushi", "yamakagashi", "shimahebi", "aodaisho"],
    note: "ヘビ専門の研究・展示施設。毒蛇温室の「現在展示中の種類」にハブ・ニホンマムシ・ヤマカガシ、屋外にシマヘビ放飼場がある。冬眠期や天候によっては姿が見えないことも。"
  },
  {
    id: "ueno", kind: "zoo",
    name: "上野動物園（両生爬虫類館）", pref: "東京都台東区", lat: 35.7163, lng: 139.7714,
    species: ["osansho", "akahara", "amagaeru", "hikigaeru", "ishigame", "semaru", "aodaisho"],
    note: "公式の生き物図鑑に載る種。アマガエルは「ヒガシニホンアマガエル」、ヒキガエルは「アズマヒキガエル」として紹介されている。セマルハコガメは企画展示「カメカメエブリバディ」（2026年12月27日まで）で展示予定とされている。"
  },
  {
    id: "inokashira", kind: "zoo",
    name: "井の頭自然文化園（水生物館ほか）", pref: "東京都武蔵野市", lat: 35.7003, lng: 139.5733,
    species: ["osansho", "akahara", "amagaeru", "akagaeru", "hikigaeru", "ishigame", "aodaisho"],
    note: "公式の生き物図鑑に載る種。アマガエルは「ヒガシニホンアマガエル」、ヒキガエルは「アズマヒキガエル」として紹介されている。都立の動物園・水族園で東京産イモリの保全に取り組んでいる。"
  },
  {
    id: "kasai", kind: "aquarium",
    name: "葛西臨海水族園", pref: "東京都江戸川区", lat: 35.6403, lng: 139.8622,
    species: ["akahara"],
    note: "公式の生き物図鑑に載る両生類はアカハライモリ。2028年の新水族園開業に向けて整備中のため、展示が変わる可能性あり。"
  },
  {
    id: "enosui", kind: "aquarium",
    name: "新江ノ島水族館（ウミガメの浜辺）", pref: "神奈川県藤沢市", lat: 35.3088, lng: 139.4807,
    species: ["akaumigame", "aoumigame"],
    note: "屋外展示「ウミガメの浜辺」でウミガメを間近に観察できる。相模湾で産卵するアカウミガメの産卵巣の保全にも、50年以上取り組んでいる。"
  },
  {
    id: "aquatotto", kind: "aquarium",
    name: "世界淡水魚園水族館 アクア・トト ぎふ", pref: "岐阜県各務原市", lat: 35.3716, lng: 136.8116,
    species: ["osansho"],
    note: "長良川の源流から河口までを再現した淡水の水族館。3階の上流エリアで、特別天然記念物のオオサンショウウオを展示している。"
  },
  {
    id: "nagoya", kind: "aquarium",
    name: "名古屋港水族館", pref: "愛知県名古屋市", lat: 35.0907, lng: 136.8784,
    species: ["akaumigame", "aoumigame"],
    note: "南館のウミガメ回遊水槽と人工砂浜で、毎年アカウミガメが産卵する。2026年に生まれた子ガメは南館3階の子ガメ水槽で展示。"
  },
  {
    id: "akame", kind: "special",
    name: "赤目滝水族館（旧 日本サンショウウオセンター）", pref: "三重県名張市", lat: 34.5600, lng: 136.0960,
    species: ["osansho"],
    note: "2024年にリニューアル。赤目生まれのオオサンショウウオを含む国内産サンショウウオ類を展示。今回は公式の最新の展示一覧を確認できなかったため、お出かけ前に確認を。"
  },
  {
    id: "kyotozoo", kind: "zoo",
    name: "京都市動物園", pref: "京都府京都市", lat: 35.0127, lng: 135.7833,
    species: ["osansho", "akahara", "hikigaeru", "ishigame", "semaru", "aodaisho"],
    note: "公式の「どうぶつ図鑑」で、は虫類・両生類として紹介されている種。オオサンショウウオは1991年に安佐動物公園から来園した個体。"
  },
  {
    id: "kyoto", kind: "aquarium",
    name: "京都水族館", pref: "京都府京都市", lat: 34.9875, lng: 135.7485,
    species: ["osansho"],
    note: "「京の川」エリアでオオサンショウウオを展示。在来種のほか、外来のチュウゴクオオサンショウウオとの交雑個体の問題も紹介している。"
  },
  {
    id: "tennoji", kind: "zoo",
    name: "天王寺動物園（爬虫類生態館アイファー）", pref: "大阪府大阪市", lat: 34.6513, lng: 135.5087,
    species: ["ishigame"],
    note: "2023年3月にリニューアルした「日本の自然エリア」で、準絶滅危惧種のニホンイシガメが野生に近い環境で暮らす様子を見られる。"
  },
  {
    id: "suma", kind: "aquarium",
    name: "神戸須磨シーワールド", pref: "兵庫県神戸市", lat: 34.6464, lng: 135.1284,
    species: ["akaumigame", "aoumigame", "ishigame"],
    note: "アクアライブ「ロッキーライフ」で日本近海のウミガメ5種を展示。ニホンイシガメは3階の上流水槽「ローカルライフ」で展示。"
  },
  {
    id: "hanzaki", kind: "special",
    name: "はんざきセンター（真庭市オオサンショウウオ保護センター）", pref: "岡山県真庭市", lat: 35.1890, lng: 133.6900,
    species: ["osansho"],
    note: "湯原温泉にある保護施設。幼生から1mを超える個体まで、保護されたオオサンショウウオを間近で観察できる。"
  },
  {
    id: "asa", kind: "zoo",
    name: "広島市安佐動物公園", pref: "広島県広島市", lat: 34.5105, lng: 132.5076,
    species: ["osansho", "ishigame", "nihon-tokage", "aodaisho", "mamushi"],
    note: "公式の園内マップに載る種。オオサンショウウオははちゅうるい館2階と「どうぶつ子育ての家」（年齢別の展示）で見られる。1979年から飼育下繁殖を続ける研究拠点。"
  },
  {
    id: "hirakawa", kind: "zoo",
    name: "鹿児島市平川動物公園", pref: "鹿児島県鹿児島市", lat: 31.5088, lng: 130.5382,
    species: ["akahara", "schlegel", "semaru", "aodaisho"],
    note: "公式の動物図鑑「HIRAKAWA Zooかん」に載る種。は虫類は主に「は虫類・夜行性動物館」で展示している。"
  },
  {
    id: "ogasawara", kind: "special",
    name: "小笠原海洋センター", pref: "東京都小笠原村（父島）", lat: 27.0807, lng: 142.2051,
    species: ["aoumigame"],
    note: "通称「カメセンター」。飼育中のアオウミガメを見学でき、夏〜初秋には子ガメに出会えることも。"
  },
  {
    id: "harahabuya", kind: "special",
    name: "原ハブ屋奄美", pref: "鹿児島県奄美市", lat: 28.4313, lng: 129.6941,
    species: ["habu"],
    note: "店内奥で生きたハブと、ハブに似たヘビを並べて展示。見分け方を学べる。ショーは別料金。"
  },
  {
    id: "churaumi", kind: "aquarium",
    name: "沖縄美ら海水族館（ウミガメ館）", pref: "沖縄県本部町", lat: 26.6942, lng: 127.8779,
    species: ["akaumigame", "aoumigame"],
    note: "海洋博公園内のウミガメ館（無料）。アカウミガメ・アオウミガメなど複数種を飼育し、繁殖研究にも取り組む。"
  },
  {
    id: "okinawaworld", kind: "special",
    name: "おきなわワールド（ハブ博物公園）", pref: "沖縄県南城市", lat: 26.1406, lng: 127.7488,
    species: ["habu"],
    note: "ハブをはじめとするヘビの展示や標本、ショーがある。"
  }
];

window.FACILITY_KIND = {
  zoo: "動物園",
  aquarium: "水族館",
  special: "専門施設"
};

/* 地方ごとの表示範囲 */
window.REGIONS = [
  { key: "all", label: "全国", bounds: [[24.0, 122.9], [45.6, 146.0]] },
  { key: "hokkaido", label: "北海道", bounds: [[41.3, 139.3], [45.6, 145.9]] },
  { key: "honshu", label: "本州", bounds: [[33.4, 130.8], [41.6, 142.1]] },
  { key: "kyushu", label: "四国・九州", bounds: [[30.9, 128.9], [34.5, 134.9]] },
  { key: "nansei", label: "南西諸島", bounds: [[24.0, 122.9], [30.6, 131.2]] },
  { key: "ogasawara", label: "小笠原", bounds: [[26.5, 141.9], [27.8, 142.4]] }
];
