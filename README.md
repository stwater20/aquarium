# 台灣水族箱・潮汐小境

從[潮汐小境首頁](https://aquarium.sectools.tw/)選擇遊戲。兩款遊戲各自保存在同一瀏覽器的不同存檔中。

- [台灣水族箱](https://aquarium.sectools.tw/studio.html) 可以餵魚、培育幼魚、佈置魚缸，在八座海岸棲地收藏 18 種台灣海魚。
- [大魚吃小魚](https://aquarium.sectools.tw/fish-eat-fish.html) 是 HD-2.5D 單人獵食遊戲。從一尾 12 公分的小魚開始，和 132 尾會群游、逃跑和追擊的魚一起穿梭珊瑚礁。

## 在本機試玩

使用 Node.js 22 以上，在專案目錄執行 `npm start` 或 `node server.mjs`，開啟 [http://127.0.0.1:8080](http://127.0.0.1:8080)。遊戲全部在瀏覽器執行，可直接以靜態網站發布。

### 首頁與搜尋

`index.html` 直接連結兩款遊戲，進入各自的頁面才載入遊戲程式。原本的 `/#tank`、`/#backup`、魚友及參觀連結仍會帶著網址參數前往 `studio.html`。首頁使用 WebSite、CollectionPage 及 ItemList 結構化資料，遊戲頁各自提供 VideoGame 資料和分享圖。

變更遊戲網址時，請一併更新 `scripts/build-field-guide.mjs`、攻略和入口頁的連結及結構化資料，執行 `node scripts/build-field-guide.mjs` 更新圖鑑、棲地及網站地圖，再執行 `npm test`。首頁插畫和字型來源見[首頁美術說明](./assets/home/README.md)。

## 大魚吃小魚

### 操作和規則

| 操作 | 方式 |
| --- | --- |
| 游動 | WASD、方向鍵、按住滑鼠指向目標或在觸控螢幕拖曳。也可點一下游到指定位置。 |
| 衝刺 | 空白鍵、Shift 或右下角的閃電。冷卻時間 2.6 秒。 |
| 獵食 | 比目標長超過 8% 時靠近即可吞食。3 秒內連吃，最高 5 倍分。每長 4 公分升一級，體長上限 36 公分。 |
| 避險 | 紅色驚嘆號代表天敵，點左下雷達查看完整地圖。首次游動後有 5 秒保護，可放心吃小魚。 |
| 換造型 | 點左上頭像改暱稱或選擇 6 種魚。點上方海域名稱切換 8 個海景，保留本局進度。 |
| 暫停 | 按 P 或點右上角暫停鍵。開啟選單和切換分頁時也會暫停。 |
| 個人紀錄 | 點獎盃查看本局分數、吞食數和個人最高分。 |

重新整理或重生會從初始體長開始。個人最高分、暱稱、魚種與偏好在目前瀏覽器保存，與經營模式的進度分開。

### 程式與驗證

- `arena/world.js` 每秒模擬 30 次，處理魚群移動、獵食、成長、計分與重生。
- `arena/models.js` 生成魚體、眼睛、鰭與尾部的 3D 網格。`arena/light.js` 在海床與魚身使用一致的動態水紋和光束，深處光線較弱。`arena/scene.js` 負責跟隨鏡頭、視差、投影、魚群、氣泡及雷達。沒有 WebGL 時使用預先渲染的角色圖。
- [場景美術與生成提示](./assets/arena/README.md) 說明橫式和直式底圖的來源。
- 執行 `npm test` 可檢查獵食、成長、重生及原有養魚功能。

## 海邊觀察室

在首頁或「大魚吃小魚」的遊戲設定選擇「台灣水族箱」，或開啟 [studio.html](./studio.html)。從墾丁珊瑚礁的三位住民開始，替魚兒取名、拾取信物並培育幼魚。共 18 種台灣魚、八座棲地的觀察任務和三個造景位置。

按「餵魚開飯」或 `F` 可餵魚。點玻璃缸或開啟 [魚缸近景](./studio.html#tank) 直接照顧魚兒。點左上角的「台灣水族箱」即可回到觀察室。養魚進度儲存在目前瀏覽器，離線收益最多補算八小時，所有魚缸共用 25,000 枚待收貝幣上限。

從「遊戲設定」進入「備份與還原」下載 JSON 存檔。把檔案帶至新裝置或瀏覽器，從同一頁選檔、預覽並確認還原。如果選錯檔，可在原瀏覽器復原到上一份匯入前的進度。下載檔可以在清除網站資料後使用。[存檔轉移與復原教學](https://aquarium.sectools.tw/guide/#save)

有魚的棲地也會累積彩貝和珍珠。魚缸有兩隻同種成魚和一個空位時，可花 4 枚彩貝培育幼魚。75 秒後可接回幼魚，約 10 分鐘後成長為成魚。

魚缸住滿時，從「住民」移魚到有空位的棲地，或放入 24 格暫養池。育幼期間保留一個幼魚空位與所需的同種成魚。暫養池會隨遊戲進度一併保存。[滿缸管理教學](https://aquarium.sectools.tw/guide/#tank-capacity)

第一次與某種魚互動會在缸中掉落專屬信物。透過「收藏」查看套組獎勵，或在「佈置魚缸」用信物製作裙礁貝殼風鈴。「分享魚缸」可下載 PNG 照片，或複製免登入的參觀快照連結。快照只包含分享當下的魚種、魚名和造景。

魚種與棲地的獨立介紹頁直接使用 `game-state.js` 的名稱、數值與分布資料。編輯內容後以 Node.js 22 以上執行 `node scripts/build-field-guide.mjs`，更新靜態頁面與 `sitemap.xml`。

執行 `node --test` 可驗證棲地解鎖、魚兒收藏、備份還原與圖鑑連結。

## 魚友服務

`social/worker.mjs` 為獨立的 Sites Worker，`social/schema.sql` 為 D1 資料庫結構。正式環境依賴 Sites 管理的登入身分與 `DB` 綁定。服務只記錄玩家主動發佈的魚缸快照、登入連線和互助。領取互助後先寫入目前瀏覽器的存檔，再向服務確認，讓同一瀏覽器在斷線時能重試。養魚進度的搬移及還原使用本機 JSON 備份。遊戲前端在 `social-client.js` 設定正式服務網址。

<details>
<summary>海邊觀察室與工具列的美術素材及生成提示</summary>

橫版場景、直版場景與六件道具使用內建 ImageGen 生成，轉為 WebP。直版以橫版場景為參考圖。觀察室和近景共用同一個 Canvas 與魚群，分享圖 `assets/studio/share.jpg` 取自觀察室畫面。標題使用 Noto Sans TC 的五字子集，授權見 [SIL Open Font License](assets/studio/OFL.txt)。

### 海邊觀察室（橫版） · assets/studio/lookout.webp

> Create a fully painted, beautiful, cinematic wide 16:9 environment key art for the opening screen of a premium original cozy indie game set in a little Taiwanese seaside aquarium workshop. Make art only, absolutely no writing, UI, title, logos or typography. Landscape 1920x1080 or wider. This scene is an interactive stage. Fixed front camera looking slightly down toward a honey wood workshop tabletop. THE MOST IMPORTANT OBJECT is one single big, gorgeous, beautifully crafted retro modern rectangular GLASS AQUARIUM at the RIGHT, its glass front spans approximately x=44% to x=92% and y=20% to y=76% of the whole picture, facing almost EXACTLY straight toward the camera so it can be used as a real animated game viewport. A chunky deep petrol blue enamel hood and base, softly rounded rectangular front corners, tasteful little polished antique brass screws, subtle trim, two tiny glowing indicator lights, clip-on filter and a little analog dial, soft white-blue overhead light coming from beneath the lip. A very slight edge of the right side visible, a believable physical object. Beautifully luminous clear tropical turquoise and marine blue water with visible waterline and fine caustic highlights and faint reflection on the glass, lush believable small formations of dusty pink and apricot branching corals, gently waving teal plants, lavender stone, and pale rippled sand along the bottom inside, tastefully COMPOSED ALONG THE SIDES AND BASE OF THE TANK. Leave the large middle 70 percent CLEAR OPEN tranquil ocean blue negative space behind the fish that the game adds, no fish of any kind in this image. Concentrate around the tank a few tactile props at a small scale, scattered seashells, a glass float, on the tabletop immediately in front of its right corner a little bright coral orange fish food tin with a simple fish silhouette, a notebook, no lettering. The table surface is in the bottom quarter. Warm amber sunset reflection mixes with cyan glow spilling on the wood in front of tank. Behind the aquarium an open weathered tealy wooden window with a dreamy view over a misty warm pastel peach & lavender sunset sky, Taiwan coast, distant green headlands, a small white Taiwanese lighthouse glimpsed above or beside the tank and a few village lights. In the LEFT 38 percent of the frame keep it QUIETER and naturally much darker, deep marine blue wooden interior wall in soft shadow with only simple suggestions of shelves and books, silhouettes of a plant at far left, soft rim lighting, so white menu text can be placed in later. No central post, do not fill the left area with distracting objects. Details of a real inhabited island marine studio. Gentle golden rays, dust floating, hand painted animated-film background, precise believable forms, cohesive rich painterly brushwork, gorgeous premium 3D light and materials, crisp and tactile as a collectible diorama. Charming, luminous, intricately art directed, stylish natural anime environment art. Wide, edge-to-edge scene. No people, no animals, no fish, no fish silhouettes anywhere except for the small mark on the tin, no words, no signs, no graphic overlays, no artificial gradients or frames.

### 海邊觀察室（直版） · assets/studio/lookout-portrait.webp

> Adapt image 1, the Taiwan seaside aquarium studio painting, into a dedicated tall portrait smartphone game background, 9:16 VERTICAL composition. Preserve the SAME turquoise enamel rounded aquarium with brass screws, analog dial top right, filter, luminous waterline, tiny coral rock gardens, warm sunset, breezy coast with white lighthouse, richly hand-painted fine art quality. Recompose for vertical space, do not simply crop. Show the entire glass aquarium, centered, front-on, dominating the middle horizontal band of the picture, the rims at about 4 percent and 96 percent of total width; top hood starts about 34% down from the top, the bottom of the base at 72% down. Give it an attractive TALLER squarish front pane versus the landscape original to make the tank a substantial centerpiece. Keep the blue open water in its center beautifully clear, especially strong sense of depth, no animals or fish. A little glowing filter on top. Above the aquarium, left and center UPPER QUARTER shows the dark navy wooden wall of the studio, in rich muted shadow, hints of books in far upper corner and trailing tropical leaves as quiet framing for typography to be added later. A tall open window towards the upper right lets in the orange sunrise over a dark coast, small white lighthouse, colorful blushed violet sky and sea. Below the aquarium, the whole bottom quarter is the warm wooden desk top with its wonderful blue reflection, a few small seashells to the left, book and fish food tin to the far right edge, uncluttered central wooden tabletop. Maintain a natural intimate cinematic painterly environment, the open water in the aquarium must be empty because animated fish will be added later. Absolutely no baked-in fish or animals, no people, no text or typography, no UI, no vignetting. One full-bleed 9:16 portrait artwork.

### 觀察室與魚缸道具 · assets/studio/objects.webp

> Create a set of SIX bespoke illustrated 3D game item icons on a completely TRANSPARENT background, as one sprite sheet, exact layout of THREE equal columns and TWO equal rows, landscape 3:2 1536 by 1024. Each object is a self-contained opaque, glossy hand-painted miniature with appealing volume and exquisite tactile details. SIX correctly aligned, isolated objects centered in their own square cell with generous transparent margins all around each one. Each object covers about 75% of the width and 75% of the height of its cell. No ground, no flat platform except where specified, no circular badge or background, no border. Angled slightly down three-quarter view like a high-end cozy simulation videogame. Art direction: elegant vibrant nautical island collectibles, arctic teal enamel, varnished warm amber wood, coral orange stripes, warm off-white and gold brass details, joyful rounded proportions, top-left warm highlights and soft blue ambient occlusion. TOP LEFT: a classic knotted clear water bag with a single cute chubby orange and white side-facing clownfish with ONE eye inside, aqua water glints, coral red bow knot at the top, for the fish market. TOP MIDDLE: an open teal hardback marine field guide with ivory pages, recognizable painted blue fish specimen on the page, and a red bookmark. TOP RIGHT: a single iconic squat cylindrical sun-orange metal FISH FOOD CANISTER with a warm yellow metal lid and a deep ocean blue label carrying a large ivory fish symbol, a few round feed pellets nearby. BOTTOM LEFT: a single branching pink-red coral sprig, a few teal seaweed leaves and one ivory seashell on a small gray-blue rock base. BOTTOM MIDDLE: a single thick closed warm brown leather captain's logbook with a brass anchor emblem on its cover, pale page block, coral bookmark, brass reinforced corner caps. BOTTOM RIGHT: an open gold brass nautical pocket compass with a navy dial, red north pointer and teal strap. Exact grid layout, all six separate, no duplicates, same physical scale, each object bold, easily legible when reduced to a small icon. No readable letters, no words, no watermarks, no decorative sparkles or extraneous objects between the cells.

</details>

<details>
<summary>目前使用的寫實棲地素材與生成提示</summary>

八張場景底圖以內建 ImageGen 生成並轉為 WebP，用於詮釋台灣海域的遊戲場景。魚群、造景和粒子動畫由遊戲的 Canvas 繪製。

### 墾丁珊瑚礁 · assets/reef.webp

> Use case: stylized-concept. Asset type: the entire backdrop inside an original premium fantasy aquarium management browser game, live fish sprites and UI will be composited separately. Generate a striking cinematic wide 3:2 underwater screenshot-quality environment with a very strong production level, no text. Imagine an enchanted shallow reef grotto seen from underwater at aquarium eye height, rendered as a polished painterly 3D fantasy game: crisp coral and aquascape detail in foreground, deep soft atmospheric perspective, delicate painterly edges, saturated jewel accents. The sun filters in as white-blue soft volumetric caustic light rays from the bright turquoise water surface at the upper center-left. Main middle 65 percent is unoccupied deep teal-blue open water with hazy gradients and a few tiny suspended motes; leave ample empty horizontal open water for animated fish in the middle. Build an elegant asymmetrical reef frame: along lower left, coral pink and wine-purple branching corals, pale small anemones and teal sea ferns growing from rounded midnight-indigo boulders; along lower right, a much richer rocky mound of indigo stone and branching rose corals, gracefully tall dark blue aquatic reeds and a few bright warm peach tips with highlights; at the bottom center an illuminated muted blue sandy ravine and pebble trail, further back barely visible rocky forms. The very top corners are deep teal. Rich blue-green atmospheric depth with judicious lavender and coral shading, readable detail, bioluminescent accents, upscale cozy marine fantasy. The camera is inside the water, there is no glass tank frame, no divers, no ruins, no jellyfish, no fish, no creature silhouettes, no treasure chest, no symbols, no graphic overlays, no UI, no border, no typography, no watermark. Carefully compose for cropping as a wide desktop panel as well as a center-cropped vertical mobile tank.

### 綠島岩礁 · assets/grotto.webp

> Use case: stylized-concept. Asset type: an environment backdrop for an original premium fantasy aquarium management game, wide 3:2 landscape. A submerged bioluminescent sea cave. A natural broad dark basalt arch is suggested along the top corners, with glowing cyan and magenta sea fans and fine amethyst crystal formations near both lower edges. In the upper third toward the center a small opening brings soft violet light into the large dark blue water column. Along the bottom center, cool purple pebbles and a few pale cyan caustics over silvery sand. Cyan-green glow on left, rose lavender glow on right. Carefully composed from inside the water with ample dark or mid-tone uncluttered open water across the middle for animated fish added separately, framing rock and plants at sides and bottom and strong environmental depth. Fine sculpted painterly 3D fantasy game aesthetic, dramatic translucent volumetric lighting, detailed richly colored corals and sea plants, luminous atmospheric scattering, beautiful yet legible calm world. Designed for center crop on mobile. Strictly no visible animals, no fish, no jellyfish, no characters, no graphic overlays, no typography, no watermarks, no tanks or frames.

### 澎湖礁岸 · assets/moon.webp

> Use case: stylized-concept. Asset type: an environment backdrop for an original premium fantasy aquarium management game, wide 3:2 landscape. A magical moonlit reef shelf in the open ocean seen below the surface at night. A luminous sliver of moonlight refracts through fair blue ripples around upper center. Cranberry and lavender gorgonian sea fans, silvery seashells, translucent pale pink corals and lavender grasses gathered around low slate-blue boulder outcrops tucked to both sides. A pale sandy seabed with cool silver and lilac caustics in lower center. Indigo, periwinkle, blossom pink, subtle warm pearl tones. Carefully composed from inside the water with ample dark or mid-tone uncluttered open water across the middle for animated fish added separately, framing rock and plants at sides and bottom and strong environmental depth. Fine sculpted painterly 3D fantasy game aesthetic, dramatic translucent volumetric lighting, detailed richly colored corals and sea plants, luminous atmospheric scattering, beautiful yet legible calm world. Designed for center crop on mobile. Strictly no visible animals, no fish, no jellyfish, no characters, no graphic overlays, no typography, no watermarks, no tanks or frames.

### 東北角岩礁 · assets/northeast.webp

> Create a brand-new 3:2 landscape background illustration for the Taiwan Aquarium game, inspired by the real Northeast Coast (東北角) of Taiwan. Realistic painterly 3D underwater environment with optically convincing clean water, layered distance haze, defined rock texture, and moving sunlight caustics. The scene is a shallow sandstone rock reef, seen entirely underwater looking into open water. Use broad angled slate-gray and ochre sedimentary bedding planes with visible long parallel strata and weathered ledges crossing the lower third, olive seaweed ribbons and textured moss green turf on the foreground rocks, and cool jade-green and blue-green water with a hint of morning amber lighting. Give the image an asymmetric arrangement, with a stepped slope rising at the left edge and light diagonally coming from the upper right. Keep clear teal open water and very little detail in the middle 60 percent between upper quarter and lower third for composited characters. Retain reef strata and a shaft of light in the central vertical crop for a phone. High-end cozy underwater game environment, soft highlights, carefully chosen landscape scale. Landscape fills the entire image. No animals, no fish, no humans, no text, no icons, no frame, no watermarks.

### 小琉球裙礁 · assets/liuqiu.webp

> Create a brand-new 3:2 landscape background illustration for the Taiwan Aquarium game, inspired by real Houshi Fringing Reef (厚石裙礁) on Xiaoliuqiu island (小琉球) in Taiwan. Realistic painterly 3D underwater environment with clear crystalline water, optically convincing wave caustics, limestone textures and layered water haze. Viewed entirely underwater just beneath a sunlit tropical sea surface, shallow pale cream reef ridges and deep parallel turquoise grooves shine through along the lower third like pleats in a skirt, with a few corals in lilac, dusty apricot and lemon on outer edges, clear turquoise, sapphire-blue water and pearl-white sand. A larger horizontal limestone ledge on the right curls away across the bottom, with a distant reef outline across the left lower quadrant. Keep broad, softly shaded medium blue open water in the middle 60 percent between upper quarter and lower third for composited colorful cartoon characters. Let some cream ridges and caustics appear in the central vertical crop for a phone. Airy late-morning light, high-end cinematic aquarium game backdrop, color and striking geological texture without visual clutter. Landscape fills the entire image. No animals including turtles and fish, no humans, no text, no icons, no frame, no watermarks.

### 台江潟湖 · assets/taijiang.webp

> Generate one new 1536 × 1024, 3:2 landscape environment for an original Taiwan Aquarium game. Entirely underwater inside the sheltered brackish Taijiang lagoon near Tainan's Qigu sandbars and tidal mangrove creeks. Premium realistic painterly 3D environment, believable caustics and layered atmospheric perspective. Warm muted jade and olive water, morning gold light wending diagonally through the shallow rippling top, realistic smooth rippled fine sand and silt along the lower quarter with a meandering shallow pale sand channel at lower center. At the far left and right near the bottom put believable dark branching roots reaching the silty shallows with small clusters of pencil-like mangrove pneumatophores, muted translucent green plant forms and a few tiny scattered stones and oyster shells on the substrate. Main middle 65 percent a broad moderately lit open olive-turquoise gradient, clear at game reading distance with soft vertical underwater haze, low detail for animated cartoon fish. Depth is suggested by layers of soft jade against the near shore textures. Bright mids, rich color, cohesive with cinematic natural underwater aquarium artwork. When cropped to the center vertical region on a phone, still clearly show the sun shafts, calm shallow ripples and sand channel. Full bleed. No visible animals or fish, no birds or people, no boats, no coral, no large boulders, no split above-water view, no interface, no letters, no frames, no watermarks.

### 花蓮石梯坪 · assets/shitiping.webp

> Generate one new 1536 × 1024, 3:2 landscape environment for an original Taiwan Aquarium game. Completely underwater, inspired by the wave-cut volcanic tuff coast of Shitiping in Hualien, Taiwan. Premium realistic painterly 3D with clear depth, richly textured pale gray-white speckled volcanic tuff, an aquamarine ocean opening, finely rendered beam scattering and caustics. Shape an assortment of shallow pale stone ledges like eroded steps along the bottom and at the far left. A smooth rounded pothole worn in the pale volcanic platform is visible at lower center-right from a low oblique underwater angle, and narrow grooves in the white rock terrace extend toward bright open sea. Sparse small clusters of dark burgundy algae and lime-yellow encrusting corals low on the rocks, all more subdued than the pale terrace. Direct warm pale morning sunlight filters down from upper center-left, the water body blue-green with richer ocean blue at the right. Keep the middle 65 percent open water, above the ledges and below the gently rippling surface, with near-zero detail for animated fish. Authentic natural scene, light and space, clear bright blue water, no limestone karst or exotic canyon. Retain a chalk-white rock step and a pale teal groove within a mobile center crop. Full bleed. No animals, no characters, no people, no cave, no graphic overlays, no words, no frame, no watermarks.

### 馬祖礁灣 · assets/matsu.webp

> Generate one new 1536 × 1024, 3:2 landscape environment for an original Taiwan Aquarium game. View entirely underwater just inside a sheltered natural rocky cove inspired by the north islands of Matsu, Taiwan. Premium cinematic painterly-realistic 3D environment, natural surfaces and layered deep-water clarity. Give the cove a distinctly quiet cool northern character using irregular rounded granitic boulders with recognizable finely speckled grains of dusky gray and russet-pink feldspar, mixed smaller rounded gravel and smooth gray-blue pebbles at the bottom, and a few sparse dark burgundy seaweed patches and golden kelp along side rocks. One low diagonal jumble of rounded boulders sloping inward from the right, a narrower silvery slate bank at the left and a sinuous pale pebble path near bottom center, mature realistic scale. Place the gently moving water surface at the top under cool silver early-morning light, narrow soft shafts at upper center-right. Water dark teal-blue at center with cool periwinkle accents, serene with good contrast against colorful characters, not a night or cave scene. Keep the middle 65 percent open with extremely little detail, with some granite pebbles and light in the phone center crop. Full bleed. No animals, no fish, no jellyfish, no bubbles drawn like game particles, no people, no buildings, no lanterns, no text, no interface, no border, no watermarks.

</details>

<details>
<summary>備用 Q 版棲地素材與生成提示</summary>

以內建 ImageGen 製作，使用原本的遊戲分享圖作為 Q 版魚兒的畫風參考。下面的共同提示後，再依棲地附上對應的場景提示。

### 共同提示

> Use case: style-transfer / stylized-concept. Generate ONE original 3:2 wide landscape game tank background, viewed entirely from underwater, for a premium cozy chibi aquarium management game. The supplied game share card is only a STYLE REFERENCE for the existing rounded, glossy chibi fish. Match how those sprites use simplified rounded contours, broad softly cel-shaded color fields, painted rim highlights and a playful slightly toy-like finish. Make an environment with rounded chunky forms, a few strong deliberately designed shapes, clean soft outlines, simplified smooth gradients, color harmony and buildable visual depth. Avoid photoreal stone surfaces, tiny fractal coral shapes, detailed leafy noise and hard black outlines. Layered hand-painted 2.5D cartoon game scenery, rich soft candy colors rather than washed-out pastels. Framing: distinct large objects at the corners and bottom with a few identifying elements across top-middle or bottom-middle that remain visible in a center-cropped phone viewport. Keep the middle 60 percent of the canvas as clean ocean for live fish sprites, medium-toned turquoise/blue/purple with ample contrast, a subdued back wall or soft haze and subtle suspended bubbles. Strong fine art direction with a clearly readable silhouette at thumbnail size. DO NOT draw any fish, animals, characters, title, letters, watermark, app UI, window border, tank glass or scene labels. The input card's title and fish must not appear in this output.

### 墾丁珊瑚礁 · assets/kenting-q.webp

> Setting: a sunny Kenting coral reef in southern Taiwan. Charming warm tropical lagoon palette of jade turquoise, bright aqua sunshafts, dusty coral pink, ripe apricot and creamy lemon. The water surface at the top catches a big slanted yellow-white shaft. Foreground sides use groups of LARGE pillowy salmon-pink lobe coral and rounded peach branch coral like sculpted clay, lettuce-green wavy sea plants and smooth turquoise pebbles. Warm golden sand shows at the bottom center with a few rounded pink/shell accents and stylized thick caustic ribbons. A single peach rounded coral cluster near bottom-mid toward right is still visible on phones. Distinct silhouette as open U-shaped coral garden under an unbroken bright sea surface. Joyful daylight scene.

### 綠島岩礁 · assets/green-island-q.webp

> Setting: Green Island on Taiwan's eastern coast, imagined as an underwater volcanic arch and grotto. Palette of mint green, emerald, lagoon jade, dark forest-accented blue, and turquoise highlights with a few soft chartreuse-tipped anemones. The defining large structure is a smooth horseshoe lava-rock arch, wide enough to occupy the top half and visibly sweep across top-center, bulbous cartoon outlines and obvious dark rounded boulders unlike the basalt column geometry of Penghu. The arch frames a dim mint window showing teal open water where fish will swim. Rounded mint sea plants, bright green glints on pebbles, lush sea grass and a slightly glowing aqua sandy path below. Make the arch recognizable even in center phone crop. Keep palette green and cool rather than purple. Mysterious but welcoming, clean low-detail middle, no crystals.

### 澎湖礁岸 · assets/penghu-q.webp

> Setting: Penghu's basalt coast below moonlit water. Palette of lavender, periwinkle blue, plum purple, peach-pink sea fans, warm pearl white, and soft amber reflections. The defining local landmark is terraced hexagonal basalt columns like chunky vertical bundle-shaped rock prisms, with rounded beveled edges, carefully composed around the lower left and lower right and receding as a short stepped column formation visible in the lower center of the portrait crop. A subtle crescent moon is visible through the water surface at the top center, diffusing lilac moonbeams. Pearl-lit sand below with simple blue-pink caustic patterns, round shell forms and a few broad pink gorgonian fans. Distinct purple nighttime scene with geometric but soft cartoon silhouettes and a low silhouette well below the middle open water. No cartoon faces on environment objects.

</details>
