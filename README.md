# 台灣水族箱・潮汐小境

繁體中文的水族箱經營遊戲。從墾丁珊瑚礁的三位住民開始，餵食、清潔、收取貝幣，再用委託獎勵解鎖綠島岩礁和澎湖礁岸。可收集八種在台灣海域有紀錄的魚，並擺放五件造景。

[立即遊玩](https://aquarium.sectools.tw/) · [遊戲介紹與魚類來源](https://aquarium.sectools.tw/about/)

## 開始遊玩

在專案目錄啟動靜態伺服器。

```sh
python3 -m http.server 8080
```

開啟 [http://localhost:8080](http://localhost:8080)。遊戲支援滑鼠、觸控和鍵盤操作，按 `F` 可餵食。遊戲進度儲存在目前的瀏覽器，離線貝幣收益最多累積八小時。

有魚的棲地也會累積彩貝和珍珠。魚缸有兩隻同種成魚和一個空位時，可花 4 枚彩貝培育幼魚。75 秒後可接回幼魚，約 10 分鐘後成長為成魚。

<details>
<summary>目前使用的寫實棲地素材與生成提示</summary>

三張場景底圖以內建 ImageGen 生成並轉為 WebP，用於詮釋台灣海域的遊戲場景。魚群、造景和粒子動畫由遊戲的 Canvas 繪製。

### 墾丁珊瑚礁 · assets/reef.webp

> Use case: stylized-concept. Asset type: the entire backdrop inside an original premium fantasy aquarium management browser game, live fish sprites and UI will be composited separately. Generate a striking cinematic wide 3:2 underwater screenshot-quality environment with a very strong production level, no text. Imagine an enchanted shallow reef grotto seen from underwater at aquarium eye height, rendered as a polished painterly 3D fantasy game: crisp coral and aquascape detail in foreground, deep soft atmospheric perspective, delicate painterly edges, saturated jewel accents. The sun filters in as white-blue soft volumetric caustic light rays from the bright turquoise water surface at the upper center-left. Main middle 65 percent is unoccupied deep teal-blue open water with hazy gradients and a few tiny suspended motes; leave ample empty horizontal open water for animated fish in the middle. Build an elegant asymmetrical reef frame: along lower left, coral pink and wine-purple branching corals, pale small anemones and teal sea ferns growing from rounded midnight-indigo boulders; along lower right, a much richer rocky mound of indigo stone and branching rose corals, gracefully tall dark blue aquatic reeds and a few bright warm peach tips with highlights; at the bottom center an illuminated muted blue sandy ravine and pebble trail, further back barely visible rocky forms. The very top corners are deep teal. Rich blue-green atmospheric depth with judicious lavender and coral shading, readable detail, bioluminescent accents, upscale cozy marine fantasy. The camera is inside the water, there is no glass tank frame, no divers, no ruins, no jellyfish, no fish, no creature silhouettes, no treasure chest, no symbols, no graphic overlays, no UI, no border, no typography, no watermark. Carefully compose for cropping as a wide desktop panel as well as a center-cropped vertical mobile tank.

### 綠島岩礁 · assets/grotto.webp

> Use case: stylized-concept. Asset type: an environment backdrop for an original premium fantasy aquarium management game, wide 3:2 landscape. A submerged bioluminescent sea cave. A natural broad dark basalt arch is suggested along the top corners, with glowing cyan and magenta sea fans and fine amethyst crystal formations near both lower edges. In the upper third toward the center a small opening brings soft violet light into the large dark blue water column. Along the bottom center, cool purple pebbles and a few pale cyan caustics over silvery sand. Cyan-green glow on left, rose lavender glow on right. Carefully composed from inside the water with ample dark or mid-tone uncluttered open water across the middle for animated fish added separately, framing rock and plants at sides and bottom and strong environmental depth. Fine sculpted painterly 3D fantasy game aesthetic, dramatic translucent volumetric lighting, detailed richly colored corals and sea plants, luminous atmospheric scattering, beautiful yet legible calm world. Designed for center crop on mobile. Strictly no visible animals, no fish, no jellyfish, no characters, no graphic overlays, no typography, no watermarks, no tanks or frames.

### 澎湖礁岸 · assets/moon.webp

> Use case: stylized-concept. Asset type: an environment backdrop for an original premium fantasy aquarium management game, wide 3:2 landscape. A magical moonlit reef shelf in the open ocean seen below the surface at night. A luminous sliver of moonlight refracts through fair blue ripples around upper center. Cranberry and lavender gorgonian sea fans, silvery seashells, translucent pale pink corals and lavender grasses gathered around low slate-blue boulder outcrops tucked to both sides. A pale sandy seabed with cool silver and lilac caustics in lower center. Indigo, periwinkle, blossom pink, subtle warm pearl tones. Carefully composed from inside the water with ample dark or mid-tone uncluttered open water across the middle for animated fish added separately, framing rock and plants at sides and bottom and strong environmental depth. Fine sculpted painterly 3D fantasy game aesthetic, dramatic translucent volumetric lighting, detailed richly colored corals and sea plants, luminous atmospheric scattering, beautiful yet legible calm world. Designed for center crop on mobile. Strictly no visible animals, no fish, no jellyfish, no characters, no graphic overlays, no typography, no watermarks, no tanks or frames.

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
