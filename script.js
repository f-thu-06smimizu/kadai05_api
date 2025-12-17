// 注意: GitHubにプッシュするときは、この firebaseConfig にキー情報を含めない
const firebaseConfig = {
  // 提出時は、Firebase Consoleで取得した実際のキー情報を含めずに、ダミーの値を設定
  apiKey: "YOUR_API_KEY_HERE_FOR_SUBMISSION",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  // 必要なその他の設定をここに追記
};

let firebaseApp;
let auth; // 認証サービスへの参照

// Firebaseを初期化する関数
function initializeFirebase() {
  // index.htmlでSDKが読み込まれていることを確認
  if (typeof firebase !== "undefined") {
    try {
      // ローカルで開発するときは、有効なキーを設定して初期化する
      firebaseApp = firebase.initializeApp(firebaseConfig);
      auth = firebase.auth();
      console.log("Firebase initialized successfully for local testing.");


    } catch (error) {
      // キーがない、または不正な場合の想定されるエラー
      console.warn(
        "Firebase initialization failed (Expected if API key is missing for submission):",
        error.message
      );
    }
  } else {
    console.warn("Firebase SDK not loaded in index.html.");
  }
}


// 初期データ定義
let map;
let infoWindow;
let currentMarkers = [];
let currentCourse = "岡本太郎";

// 各偉人の足跡となるスポットのデータ
const COURSE_DATA = {
  岡本太郎: [
    {
      name: "太陽の塔（大阪）",
      lat: 34.809311,
      lng: 135.534899,
      info: "生命力の爆発と対峙する体験の原点",
      imageUrl:
        "https://via.placeholder.com/300x150/FF4500/FFFFFF?text=TAIYO_NO_TOH",
      keywords: "爆発, 生命力, 万博",
    },
    {
      name: "川崎市岡本太郎美術館（神奈川）",
      lat: 35.9525,
      lng: 139.5444,
      info: "太郎の芸術と生涯を知る場所。哲学に触れるスタート地点",
      imageUrl:
        "https://via.placeholder.com/300x150/FFD700/000000?text=Taro_Museum",
      keywords: "美術館, 哲学, 生涯",
    },
    {
      name: "奥入瀬渓流（青森）",
      lat: 40.5739,
      lng: 140.9701,
      info: "大暖炉『森の神話』と『河神』を擁する地。自然と調和した遺作。",
      imageUrl: "https://via.placeholder.com/300x150/008000/FFFFFF?text=Oirase",
      keywords: "自然, 渓流, 遺作",
    },
    {
      name: "縄文のビーナスが発掘された地 (長野)",
      lat: 36.002888,
      lng: 138.250527,
      info: "非合理的な生命力を見出した地。呪術的な力と対峙する場所",
      imageUrl:
        "https://via.placeholder.com/300x150/A52A2A/FFFFFF?text=Jomon_Venus",
      keywords: "縄文, 呪術, 考古学",
    },
  ],
  柳田國男: [
    {
      name: "とおの物語の館（岩手）",
      lat: 39.3308,
      lng: 141.5369,
      info: "『遠野物語』の伝承と民俗学の出発点",
      imageUrl:
        "https://via.placeholder.com/300x150/00BFFF/000000?text=Yanagita_Tono",
      keywords: "遠野, 民俗学, 伝承",
    },
    {
      name: "カッパ淵（岩手）",
      lat: 39.3512,
      lng: 141.5582,
      info: "遠野の伝承に登場する赤い河童が棲むとされる場所",
      imageUrl:
        "https://via.placeholder.com/300x150/3CB371/FFFFFF?text=Kappa_Buchi",
      keywords: "伝承, 妖怪, 神秘",
    },
    {
      name: "柳田國男生家・記念館（兵庫）",
      lat: 34.9754,
      lng: 134.7877,
      info: "「日本一小さな家」と著書で語った生誕の地",
      imageUrl:
        "https://via.placeholder.com/300x150/9932CC/FFFFFF?text=Yanagita_Hyogo",
      keywords: "生誕, 故郷, 小さな家",
    },
  ],
  菅江真澄: [
    {
      name: "秋田県立博物館・真澄資料センター（秋田）",
      lat: 39.7346,
      lng: 140.1118,
      info: "生涯を旅に捧げた真澄の業績を学ぶ拠点",
      imageUrl:
        "https://via.placeholder.com/300x150/FF8C00/FFFFFF?text=Sugae_Museum",
      keywords: "紀行, 業績, 資料",
    },
    {
      name: "入道崎（秋田）",
      lat: 39.9981,
      lng: 139.7371,
      info: "男鹿半島の最北端。真澄が紀行文に残した場所",
      imageUrl:
        "https://via.placeholder.com/300x150/4682B4/FFFFFF?text=Nyudozaki",
      keywords: "男鹿, 紀行文, 最北端",
    },
    {
      name: "十和田湖（青森/秋田）",
      lat: 40.463,
      lng: 140.8659,
      info: "『十曲湖』としてその景観を記録したカルデラ湖",
      imageUrl:
        "https://via.placeholder.com/300x150/008B8B/FFFFFF?text=Towadako",
      keywords: "カルデラ, 景観, 記録",
    },
  ],
  南方熊楠: [
    {
      name: "南方熊楠邸・顕彰館（和歌山）",
      lat: 33.7291,
      lng: 135.397,
      info: "晩年の25年間を過ごし、粘菌研究の拠点とした家",
      imageUrl:
        "https://via.placeholder.com/300x150/8B0000/FFFFFF?text=Kumagusu_Residence",
      keywords: "粘菌, 研究, 顕彰",
    },
    {
      name: "神島（和歌山）",
      lat: 33.7262,
      lng: 135.405,
      info: "神社合祀反対運動で守り、昭和天皇にご進講した島",
      imageUrl:
        "https://via.placeholder.com/300x150/DAA520/000000?text=Kashima",
      keywords: "合祀反対, 昭和天皇, 島",
    },
    {
      name: "鬪雞神社（和歌山）",
      lat: 33.737,
      lng: 135.385,
      info: "妻の生家であり、境内の森は調査研究の地",
      imageUrl:
        "https://via.placeholder.com/300x150/A0522D/FFFFFF?text=Tokei_Jinja",
      keywords: "神社, 調査, 研究",
    },
  ],
  松尾芭蕉: [
    {
      name: "採荼庵跡（東京）",
      lat: 35.6749,
      lng: 139.8,
      info: "『奥の細道』旅の出発点となった深川の地",
      imageUrl:
        "https://via.placeholder.com/300x150/483D8B/FFFFFF?text=Basho_Fukagawa",
      keywords: "奥の細道, 出発, 深川",
    },
    {
      name: "松島 雄島（宮城）",
      lat: 38.375,
      lng: 141.0735,
      info: "「松島の月」を愛し句碑が残る、風光明媚な島",
      imageUrl: "https://via.placeholder.com/300x150/6495ED/FFFFFF?text=Oshima",
      keywords: "松島, 月, 句碑",
    },
    {
      name: "立石寺（山寺）（山形）",
      lat: 38.318,
      lng: 140.435,
      info: "「閑さや 巖にしみ入る 蝉の声」を詠んだ霊場",
      imageUrl:
        "https://via.placeholder.com/300x150/FFDAB9/000000?text=Yamadera",
      keywords: "霊場, 蝉, 句",
    },
    {
      name: "奥の細道むすびの地記念館（岐阜）",
      lat: 35.371,
      lng: 136.611,
      info: "約2,400kmに及ぶ旅の終着点",
      imageUrl:
        "https://via.placeholder.com/300x150/32CD32/FFFFFF?text=Basho_Ogaki",
      keywords: "終着点, 大垣, 旅",
    },
  ],
  中沢新一: [
    {
      name: "明治大学 野生の科学研究所（東京）",
      lat: 35.698,
      lng: 139.704,
      info: "彼の思想の核となる概念が研究・発信された場所",
      imageUrl:
        "https://via.placeholder.com/300x150/808080/FFFFFF?text=Nakazawa_Meiji",
      keywords: "野生の科学, 思想, 研究",
    },
    {
      name: "中央線沿線（象徴）",
      lat: 35.701,
      lng: 139.638,
      info: "「遊牧」の思想と都市の周縁への視線（高円寺付近）",
      imageUrl:
        "https://via.placeholder.com/300x150/C0C0C0/000000?text=Nakazawa_Koenji",
      keywords: "遊牧, 都市, 周縁",
    },
  ],
  松岡正剛: [
    {
      name: "ISIS編集学校/編集工学研究所（東京）",
      lat: 35.6586,
      lng: 139.7454,
      info: "『千夜千冊』を生み出し、知の編集術を実践する拠点",
      imageUrl:
        "https://via.placeholder.com/300x150/FFA07A/000000?text=Matsuoka_ISIS",
      keywords: "編集工学, 千夜千冊, 知",
    },
    {
      name: "世田谷書斎（象徴）",
      lat: 35.6328,
      lng: 139.6599,
      info: "膨大な書物に囲まれ、「知の巨人」として思索を深めた場所（二子玉川付近）",
      imageUrl:
        "https://via.placeholder.com/300x150/FF6347/FFFFFF?text=Matsuoka_Futako",
      keywords: "書斎, 思索, 巨人",
    },
  ],
};

// 全てのスポットをIDで探せるように、一つの大きなリストにまとめる
const allPlaces = {};
for (const course in COURSE_DATA) {
  COURSE_DATA[course].forEach((place, index) => {
    const uniqueId = `${course}_${index}`;
    allPlaces[uniqueId] = {
      course: course,
      ...place,
    };
  });
}

// 地図の初期化と基本操作
// Google Mapを読み込み、初期設定を行う関数
function initMap() {
  const centerPosition = { lat: 35.68, lng: 139.7 }; // 日本の中心付近を初期位置に設定

  map = new google.maps.Map(document.getElementById("map"), {
    center: centerPosition,
    zoom: 7, // 初期ズームレベル
    gestureHandling: "greedy",
  });

  infoWindow = new google.maps.InfoWindow();

  selectCourse(currentCourse); // 初期のコースを地図に表示
  setupNavigation(); // フッターのビュー切り替えを設定
  setupCourseSelector(); // コースセレクター（プルダウン）のイベントを設定

  // Firebaseの初期化
  initializeFirebase();
}

// 古いマーカーを地図から消去する関数
function clearMarkers() {
  for (let i = 0; i < currentMarkers.length; i++) {
    currentMarkers[i].setMap(null); // 地図からピンを消す
  }
  currentMarkers = []; // リストを空にする
}

// コース選択プルダウンの変更を監視する関数
function setupCourseSelector() {
  $("#course-selector select").on("change", function () {
    const selectedCourse = $(this).val();
    selectCourse(selectedCourse); // 選択されたコース名で地図を更新
  });
}

// コースが選ばれたときに、その偉人の足跡を読み込む関数
function selectCourse(courseName) {
  if (!map) return;

  currentCourse = courseName;
  const places = COURSE_DATA[courseName];
  if (!places) return;

  clearMarkers(); // まず既存のピンを消す
  loadFootprints(map, places, courseName); // 新しいピンを設置

  // 中央の案内テキストを更新
  $("#info-card-container .card-subtitle").text(
    `ピンをクリックして、${courseName}の足跡を辿ろう`
  );
}

// スポットのピン（マーカー）を地図上に設置する主要な関数
function loadFootprints(map, places, courseName) {
  let bounds = new google.maps.LatLngBounds(); // 地図の表示範囲を調整するための変数
  const visitedList = JSON.parse(localStorage.getItem("visited_spots") || "{}"); // 訪問済みリストをストレージから取得

  places.forEach(function (place, index) {
    const position = { lat: place.lat, lng: place.lng };
    const uniqueId = `${courseName}_${index}`;
    const isVisited = !!visitedList[uniqueId]; // 訪問済みかチェック

    // 訪問済みならピンの色を変える設定
    const markerIcon = isVisited
      ? {
          url: 'data:image/svg+xml;charset=UTF-8,<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#4CAF50"/></svg>',
          scaledSize: new google.maps.Size(12, 12),
        }
      : null;

    // マーカー（ピン）を作成し地図に追加
    const marker = new google.maps.Marker({
      position: position,
      map: map,
      title: `[${place.name}の足跡 ${index + 1}]`,
      icon: markerIcon,
      uniqueId: uniqueId,
    });

    currentMarkers.push(marker);
    bounds.extend(position); // 地図の範囲を広げる

    // ピンをクリックしたときの処理を設定
    marker.addListener("click", function () {
      const recordButtonText = isVisited
        ? "訪問済み（記録済）"
        : "訪問済みとして記録する";
      const buttonDisabled = isVisited ? "disabled" : "";

      // 情報ウィンドウのHTMLコンテンツを生成
      const infoWindowContent = `
                <div class="info-window">
                    <img src="${place.imageUrl}" alt="${
        place.name
      }" style="width: 100%; height: auto; display: block; margin-bottom: 10px; border-radius: 4px;">
                    
                    <h2>[拠点 ${index + 1}] ${place.name}</h2>
                    <p>📍 ${place.info}</p>
                    
                    <hr style="margin: 15px 0;">
                    
                    <button 
                        onclick="recordVisit('${uniqueId}', '${
        place.name
      }', this)" 
                        ${buttonDisabled} 
                        style="width: 100%; padding: 10px; background-color: ${
                          isVisited ? "#4CAF50" : "#2196F3"
                        }; color: white; border: none; border-radius: 4px; cursor: pointer;">
                        ${recordButtonText}
                    </button>

                    <div class="local-echoes-box" style="margin-top: 15px; padding-top: 10px; border-top: 1px dashed #A0A0A0;">
                        <h3 style="color: #333;">周辺情報（Local Echoes）</h3>
                        <p style="font-size: 0.9em; color: #555555;">
                            この地の「生のエネルギー」を体感せよ。
                        </p>
                        <ul>
                            <li>
                                <a href="#" onclick="searchLocal('静寂', '${
                                  place.name
                                }'); return false;" style="color: #333;">
                                    森や水辺で静寂を探す 
                                </a>
                            </li>
                            <li>
                                <a href="#" onclick="searchLocal('温泉', '${
                                  place.name
                                }'); return false;" style="color: #333;">
                                    生命力を回復する温泉を探す
                                </a>
                            </li>
                            <li>
                                <a href="#" onclick="searchLocal('郷土料理', '${
                                  place.name
                                }'); return false;" style="color: #333;">
                                    土着のエネルギーを味わう郷土料理店を探す
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            `;

      infoWindow.setContent(infoWindowContent);
      infoWindow.open(map, marker);
    });
  });

  map.fitBounds(bounds); // 全てのピンが見えるように地図の範囲を調整
}

// 記録と周辺検索機能

// スポットを訪問済みとして記録する関数
function recordVisit(uniqueId, placeName, buttonElement) {
  let visitedList = JSON.parse(localStorage.getItem("visited_spots") || "{}");

  // 現在の日付で訪問日時を記録し、ログを空で保存
  visitedList[uniqueId] = {
    date: new Date().toISOString(),
    log: "",
  };

  localStorage.setItem("visited_spots", JSON.stringify(visitedList)); // ローカルストレージに保存

  // UIを「記録済み」に更新
  if (buttonElement) {
    buttonElement.textContent = "訪問済み（記録済）";
    buttonElement.style.backgroundColor = "#4CAF50";
    buttonElement.disabled = true;
  }

  alert(
    `[Atora] ${placeName} を訪問済みとして記録しました。\n旅後の「旅の記録」タブからログノートを作成できます。`
  );

  selectCourse(currentCourse); // マーカーの色を更新するためにコースを再ロード
}

// 周辺検索をシミュレーションする関数
function searchLocal(category, placeName) {
  let category_display = category;
  let search_term;

  if (category === "静寂") {
    category_display = "静かに過ごせる場所";
    search_term = "静かな公園 森林 湖畔 寺";
  } else if (category === "温泉") {
    search_term = "温泉";
  } else if (category === "郷土料理") {
    search_term = "郷土料理";
  }

  const search_query = `${placeName} 周辺の ${search_term}`;
  alert(
    `[Atora] 「${placeName}」周辺の「${category_display}」を検索します。\n検索結果を新しいマップまたはウィンドウで表示します。`
  );
}

// フッターのボタンのクリックイベントを設定する関数
function setupNavigation() {
  // フッターのナビゲーションアイテムがクリックされたら
  $(".bottom-nav .nav-item").on("click", function () {
    const targetViewId = $(this).data("view"); // 表示したいビューのIDを取得

    // 現在のビューを非表示にし、新しいビューを表示する
    $(".view").removeClass("active");
    $("#" + targetViewId).addClass("active");

    // フッターのボタンのアクティブ状態を切り替える
    $(".bottom-nav .nav-item").removeClass("active");
    $(this).addClass("active");

    // 「旅の記録」タブなら、記録リストを再描画
    if (targetViewId === "log-view") {
      renderLogView();
    }
    // 「エクスポート」タブなら、エクスポートビューを初期化
    else if (targetViewId === "export-view") {
      renderExportView();
    }
  });
}

// 旅の記録ビューに訪問済みリストを表示する関数
function renderLogView() {
  const logContainer = $("#log-list-container");
  logContainer.empty(); // 古いリストをクリア

  const visitedList = JSON.parse(localStorage.getItem("visited_spots") || "{}");
  const visitedKeys = Object.keys(visitedList);
  const totalCount = visitedKeys.length; // 訪問総数

  // ログビューのトップに総数を表示するヘッダーを追加
  const headerHtml = `
        <div style="text-align: center; padding: 10px 0; border-bottom: 1px solid #EEE; margin-bottom: 20px;">
            <h2 style="font-size: 1.2em; color: #3F51B5; margin: 0;">訪問記録の総数</h2>
            <p style="font-size: 1.8em; font-weight: bold; color: #333; margin: 5px 0 0 0;">${totalCount} / ${
    Object.keys(allPlaces).length
  } 箇所</p>
        </div>
    `;

  if (totalCount === 0) {
    logContainer.append(headerHtml);
    logContainer.append(
      '<p id="log-placeholder" style="text-align: center; color: #888; padding-top: 50px;">訪問記録がありません。地図でスポットを訪れて記録しましょう。</p>'
    );
    return;
  }

  logContainer.append(headerHtml);
  let logCardsHtml = "";

  visitedKeys.forEach((uniqueId) => {
    const record = visitedList[uniqueId];
    const place = allPlaces[uniqueId];

    if (!place) return;

    const logContent = record.log || "";
    // ログが入力済みか未入力かでステータス表示を切り替える
    const logStatus =
      logContent.length > 0
        ? `<span style="color: #4CAF50; font-weight: bold;">[記録済み]</span>`
        : `<span style="color: #FF9800;">[未入力]</span>`;
    const logButtonText =
      logContent.length > 0 ? "編集する" : "ログノートを作成";
    const visitedDate = new Date(record.date).toLocaleDateString("ja-JP");

    // ログカードのHTMLを生成
    logCardsHtml += `
            <div class="log-card" data-id="${uniqueId}">
                <h3 style="margin-top: 0; color: #3F51B5;">${place.name} (${
      place.course
    }コース)</h3>
                <p style="font-size: 0.9em; color: #555;">訪問日: ${visitedDate} / ステータス: ${logStatus}</p>
                
                <div class="log-text" style="margin-top: 10px; font-size: 0.9em; background-color: #F8F8F8; padding: 10px; border-radius: 4px; white-space: pre-wrap; color: #333;">
                    ${logContent || "旅の記録はまだ入力されていません。"}
                </div>
                
                <button onclick="openLogEditor('${uniqueId}', '${
      place.name
    }')" style="margin-top: 10px; padding: 8px 15px; background-color: #03A9F4; color: white; border: none; border-radius: 4px; cursor: pointer;">
                    ${logButtonText}
                </button>
            </div>
        `;
  });

  logContainer.append(logCardsHtml); // リストをビューに追加
}

// ログノートを入力・編集するためのポップアップを表示
function openLogEditor(uniqueId, placeName) {
  let visitedList = JSON.parse(localStorage.getItem("visited_spots") || "{}");
  const currentLog = visitedList[uniqueId] ? visitedList[uniqueId].log : "";

  // プロンプト（入力ダイアログ）でユーザーに入力を促す
  const newLog = prompt(
    `【${placeName}のログノート】\n\nあなたの考察や感想を記述してください。\n\n現在の記録:\n\n${currentLog}`,
    currentLog
  );

  if (newLog !== null) {
    // ユーザーがキャンセルしなかった場合
    if (visitedList[uniqueId]) {
      visitedList[uniqueId].log = newLog;
      localStorage.setItem("visited_spots", JSON.stringify(visitedList));
      alert(`ログノートを更新しました。`);

      renderLogView(); // リストを更新
    }
  }
}

// エクスポートとデータリセット機能

// エクスポートビューをレンダリング
function renderExportView() {
  const exportView = $("#export-view");
  exportView.empty();

  // エクスポートビューのHTMLコンテンツを生成
  const exportHtml = `
        <div class="export-ui">
            <h2 style="font-size: 1.2em; color: #333; margin-top: 0;">旅の記録をエクスポート</h2>
            <p style="font-size: 0.9em; color: #555; margin-bottom: 20px;">
                これまでの全訪問記録とログノートをMarkdown形式でダウンロードできます。
                提出課題の形式としてご利用ください。
            </p>
            <button onclick="exportLogToMarkdown()">
                <i class="fas fa-file-download"></i> Markdownファイル (.md) でダウンロード
            </button>

            <hr style="margin: 20px 0;">
            
            <h3 style="font-size: 1em; color: #D32F2F;">開発者・テスト用機能</h3>
            <button onclick="resetAllData()" style="background-color: #D32F2F;">
                <i class="fas fa-trash-alt"></i> 全データ（訪問記録・ログ）をリセット
            </button>
            <p style="font-size: 0.8em; color: #888; text-align: center;">※この操作は元に戻せません。</p>
        </div>
    `;

  exportView.append(exportHtml);
}

// ログデータをMarkdown形式で生成し、ダウンロード
function exportLogToMarkdown() {
  const visitedList = JSON.parse(localStorage.getItem("visited_spots") || "{}");
  const visitedKeys = Object.keys(visitedList);

  if (visitedKeys.length === 0) {
    alert("エクスポートできる訪問記録がありません。");
    return;
  }

  // Markdown形式のテキストを組み立てる
  let markdownContent = `# 偉人の足跡をたどる旅 - 記録ノート\n\n`;
  markdownContent += `## 総括\n`;
  markdownContent += `合計訪問箇所数: ${visitedKeys.length} / 全コース合計: ${
    Object.keys(allPlaces).length
  } 箇所\n`;
  markdownContent += `エクスポート日時: ${new Date().toLocaleString(
    "ja-JP"
  )}\n\n`;
  markdownContent += `---\n\n`;

  visitedKeys.forEach((uniqueId, index) => {
    const record = visitedList[uniqueId];
    const place = allPlaces[uniqueId];

    if (!place) return;

    markdownContent += `## ${index + 1}. [${place.course}コース] ${
      place.name
    }\n\n`;
    markdownContent += `- **訪問日:** ${new Date(
      record.date
    ).toLocaleDateDateString("ja-JP")}\n`;
    markdownContent += `- **スポット情報:** ${place.info}\n`;
    markdownContent += `- **キーワード:** ${place.keywords}\n\n`;
    markdownContent += `### 考察・ログノート\n`;
    markdownContent += `${record.log || "*(ログノートは未記入です)*"}\n\n`;
    markdownContent += `---\n\n`;
  });

  // ファイルとしてダウンロードするための処理
  const blob = new Blob([markdownContent], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Atora_TravelLog_${new Date().toISOString().slice(0, 10)}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  alert(
    `ログノート (${visitedKeys.length}件) をMarkdownファイルとしてダウンロードしました！`
  );
}

// ローカルストレージの訪問記録をすべて削除
function resetAllData() {
  if (confirm("【警告】すべての訪問記録とログノートを削除します。")) {
    localStorage.removeItem("visited_spots");

    // 画面をリロードして状態をリセット
    alert("データをすべてリセットしました。");
    location.reload();
  }
}

// initMap関数をグローバルに公開（Google Maps APIが呼び出せるように）
window.initMap = initMap;
