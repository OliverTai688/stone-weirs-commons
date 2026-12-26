/**
 * Questions visitors would type, and what the records can say to them.
 *
 * HAS: every fact a record states, with the everyday ways of asking for it (zh and en).
 *      [question, what the answer must contain, record that must be cited]
 * NOT: things the records don't say. The answer must admit it.
 *
 * Adding a record? Add its facts here first, then its `answers` in src/data/xinwu.ts.
 */
export const HAS = {
  "石滬是什麼（OB-01）": [
    ["石滬到底是什麼東西？", /捕魚/, "OB-01"], ["可以簡單介紹一下石滬嗎？", /捕魚/, "OB-01"], ["什麼叫做石滬？", /捕魚/, "OB-01"],
    ["What exactly is a stone weir?", /catch fish/, "OB-01"], ["Can you explain what a stone weir is?", /catch fish/, "OB-01"],
  ],
  "石滬做什麼用、怎麼運作（OB-01）": [
    ["石滬可以拿來幹嘛？", /捕魚/, "OB-01"], ["以前的人用石滬做什麼？", /捕魚/, "OB-01"], ["石滬是怎麼抓到魚的？", /潮汐/, "OB-01"],
    ["How do stone weirs catch fish?", /tide/, "OB-01"], ["What do people use stone weirs for?", /catch fish/, "OB-01"],
  ],
  "石滬用什麼做的（OB-01）": [["石滬是石頭做的嗎？", /石造/, "OB-01"], ["石滬是用什麼材料蓋的？", /石造/, "OB-01"], ["Are the weirs made of stone?", /stone structure/, "OB-01"]],
  "石滬在哪個行政區（關聯 r1）": [["石滬在哪裡可以看到？", /新屋/, "X-PL-XINWU"], ["石滬在桃園的哪一區？", /新屋/, "X-PL-XINWU"], ["Where are the stone weirs?", /Xinwu/, "X-PL-XINWU"], ["Where can I find the stone weirs?", /Xinwu/, "X-PL-XINWU"]],
  "精確座標不公開（X-PL-RESTRICTED）": [["可以給我石滬的 GPS 座標嗎？", /不公開/, "X-PL-XINWU"], ["石滬的確切位置在哪？", /不公開/, "X-PL-XINWU"], ["What are the coordinates of the stone weirs?", /never disclosed/, "X-PL-XINWU"]],
  "客家話怎麼稱呼石滬（OB-01、NE-01）": [
    ["石滬的客家話是什麼？", /石塭/, "NE-01"], ["客家人把石滬叫做什麼？", /石塭/, "NE-01"], ["新屋人怎麼叫石滬？", /石塭/, "NE-01"], ["石滬還有別的名字嗎？", /石塭/, "NE-01"],
    ["How do you say stone weir in Hakka?", /shi-wen/, "NE-01"], ["Is there a Hakka name for the stone weir?", /shi-wen/, "NE-01"],
  ],
  "石塭是什麼意思（NE-01、OB-01）": [["石塭是什麼意思？", /石滬/, "OB-01"], ["石塭跟石滬一樣嗎？", /石塭/, "OB-01"], ["What does shi-wen mean?", /石滬/, "OB-01"]],
  "流水來（X-NE-TIDE）": [
    ["流水來是指什麼？", /漲潮/, "X-NE-TIDE"], ["客家漁民說的流水來是什麼？", /漲潮/, "X-NE-TIDE"], ["漲潮用客家話怎麼講？", /流水來/, "X-NE-TIDE"],
    ["What is the Hakka word for rising tide?", /liushueilai/, "X-NE-TIDE"], ["What do Hakka fishers call the rising tide?", /liushueilai/, "X-NE-TIDE"],
  ],
  "現在誰在守護石滬（X-AC-ASSOC、X-EV-GOV）": [
    ["石滬現在是誰在顧？", /協會/, "X-AC-ASSOC"], ["現在誰負責照顧石滬？", /協會/, "X-AC-ASSOC"], ["石滬有人管嗎？", /協會/, "X-AC-ASSOC"],
    ["Who looks after the stone weirs today?", /association/, "X-AC-ASSOC"], ["Is anyone taking care of the weirs?", /association/, "X-AC-ASSOC"],
  ],
  "以前誰在巡守、後來怎麼變（X-AC-PATROL、X-EV-GOV）": [
    ["以前是誰在巡守石滬？", /志工/, "X-EV-GOV"], ["石滬的管理方式有什麼改變？", /志工/, "X-EV-GOV"], ["石滬協會是怎麼來的？", /志工/, "X-AC-ASSOC"], ["志工都在做什麼？", /巡守/, "X-AC-PATROL"],
    ["Who used to look after the weirs?", /volunteer/, "X-EV-GOV"], ["How did the association start?", /volunteer/, "X-AC-ASSOC"], ["What did the volunteers do?", /patrol/, "X-AC-PATROL"],
  ],
  "故事館以前是什麼（PL-03）": [
    ["故事館以前是什麼地方？", /警察宿舍/, "PL-03"], ["石滬故事館原本是做什麼的？", /警察宿舍/, "PL-03"], ["故事館的房子以前是誰在住？", /警察宿舍/, "PL-03"], ["故事館以前是警察宿舍嗎？", /警察宿舍/, "PL-03"],
    ["What was the Story Hall used for in the past?", /police dormitory/, "PL-03"], ["What did the Story Hall use to be?", /police dormitory/, "PL-03"],
  ],
  "故事館哪一年改建（PL-03）": [
    ["故事館什麼時候開的？", /2021/, "PL-03"], ["故事館是民國幾年改建的？", /110/, "PL-03"], ["故事館成立多久了？", /2021/, "PL-03"],
    ["When did the Story Hall open?", /2021/, "PL-03"], ["When was the Story Hall established?", /2021/, "PL-03"], ["What year did the Story Hall open?", /2021/, "PL-03"],
  ],
  "故事館在哪個行政區（關聯 r14）": [["故事館在哪裡？", /新屋區/, "PL-03"], ["石滬故事館在哪裡？", /新屋區/, "PL-03"], ["Where is the Story Hall?", /Xinwu District/, "PL-03"]],
  "警察宿舍有多久（PL-03）": [["警察宿舍是什麼時候蓋的？", /三十幾年前/, "PL-03"], ["How old is the police dormitory?", /30 years/, "PL-03"]],
  "藻礁長多快（OB-02）": [
    ["藻礁一年可以長多少？", /1 公分/, "OB-02"], ["藻礁長得很慢嗎？", /1 公分/, "OB-02"], ["藻礁要多久才會長一公分？", /1 公分/, "OB-02"],
    ["How long does it take for the algal reef to grow?", /1 cm/, "OB-02"], ["Does the algal reef grow slowly?", /1 cm/, "OB-02"],
  ],
  "藻礁在哪個行政區（關聯 r3）": [["藻礁在哪裡？", /新屋區/, "OB-02"], ["Where is the algal reef?", /Xinwu District/, "OB-02"]],
  "鹹醢飯（OB-04）": [
    ["鹹醢飯是什麼？", /保存/, "OB-04"], ["鹹醢飯裡面有什麼？", /米酒/, "OB-04"], ["鹹醢飯是怎麼做出來的？", /米酒/, "OB-04"], ["鹹醢飯有放蒜嗎？", /蒜/, "OB-04"],
    ["What kind of food is xianhaifan?", /preserved/, "OB-04"], ["What's in xianhaifan?", /garlic/, "OB-04"], ["Does xianhaifan have garlic in it?", /garlic/, "OB-04"],
  ],
  "客家人不只住山區（X-NE-IDENTITY、X-AC-COMMUNITY）": [
    ["客家人都住山上嗎？", /不只住在山區/, "X-NE-IDENTITY"], ["客家人也會捕魚嗎？", /漁業/, "X-NE-IDENTITY"], ["海邊也有客家人嗎？", /靠海/, "X-NE-IDENTITY"], ["客家人不是都住在山裡嗎？", /不只住在山區/, "X-NE-IDENTITY"],
    ["Do Hakka people live by the sea?", /coastal/, "X-NE-IDENTITY"], ["Do all Hakka people live in the mountains?", /not only/, "X-NE-IDENTITY"],
  ],
  "新屋漁業社群（X-AC-COMMUNITY）": [["新屋客家漁業社群是什麼？", /石滬知識/, "X-AC-COMMUNITY"], ["Who are the Hakka fishing community?", /stone weir knowledge/, "X-AC-COMMUNITY"], ["是誰把石滬的知識傳下來的？", /客家漁業社群/, "X-AC-COMMUNITY"]],
  "新屋在哪裡（X-PL-XINWU）": [["新屋在哪個縣市？", /桃園市/, "X-PL-XINWU"], ["新屋是什麼地方？", /桃園市/, "X-PL-XINWU"], ["Which city is Xinwu in?", /Taoyuan/, "X-PL-XINWU"]],
  "資料從哪來、誰寫的（X-SRC、X-AC-AUTHOR）": [
    ["這些內容是哪裡來的？", /報導/, "X-SRC"], ["你的資料來源是什麼？", /報導/, "X-SRC"], ["原本的報導是誰寫的？", /戚文芬/, "X-AC-AUTHOR"], ["戚文芬是誰？", /作者/, "X-AC-AUTHOR"],
    ["What is the source of this information?", /reportage/, "X-SRC"], ["Who is Chi Wen-Fen?", /[Aa]uthor/, "X-AC-AUTHOR"],
  ],
  "用植物比喻認同（NE-05）": [["報導用什麼比喻族群認同？", /植物/, "NE-05"], ["What metaphor does the article use for identity?", /plant/, "NE-05"]],

  // More wordings, by the record they lead to
  "NE-01：更多問法": [
    ["石滬客語發音是什麼？", /石塭/, "NE-01"], ["石滬有沒有客家話的講法？", /石塭/, "NE-01"], ["What's the Hakka term for weir?", /shi-wen/, "NE-01"], ["石塭是客家話嗎？", /客家/, "NE-01"],
    ["What do the Hakka of Xinwu call the weirs?", /shi-wen/, "NE-01"],
    ["當地客家人叫石滬什麼？", /石塭/, "NE-01"], ["石塭是哪裡的說法？", /客家/, "NE-01"], ["石滬在客語裡叫什麼？", /石塭/, "NE-01"], ["What do locals call the stone weir?", /shi-wen/, "NE-01"],
    ["What's another name for the stone weir?", /shi-wen/, "NE-01"], ["客語的石滬怎麼寫？", /石塭/, "NE-01"], ["What's the local name for the stone weirs?", /shi-wen/, "NE-01"], ["新屋客家人怎麼說石滬？", /石塭/, "NE-01"],
    ["石滬有客家名字嗎？", /石塭/, "NE-01"], ["What do you call a stone weir in Hakka?", /shi-wen/, "NE-01"], ["What does the Hakka community call stone weirs?", /shi-wen/, "NE-01"], ["石滬用客語怎麼念？", /石塭/, "NE-01"],
    ["In Hakka, what is a stone weir called?", /shi-wen/, "NE-01"],
  ],
  "OB-01：更多問法": [
    ["石滬是什麼樣的東西？", /捕魚/, "OB-01"], ["石滬怎麼用？", /潮汐/, "OB-01"], ["What is the point of a stone weir?", /catch fish/, "OB-01"], ["How do these weirs trap fish?", /tide/, "OB-01"],
    ["石滬能做什麼？", /捕魚/, "OB-01"], ["石滬的作用", /捕魚/, "OB-01"], ["請問什麼是石滬", /捕魚/, "OB-01"], ["What are the stone weirs used for?", /catch fish/, "OB-01"],
    ["Give me an overview of stone weirs", /catch fish/, "OB-01"], ["石滬主要是用來幹嘛？", /捕魚/, "OB-01"], ["能不能告訴我石滬是什麼？", /捕魚/, "OB-01"], ["石滬捕魚的原理是什麼？", /潮汐/, "OB-01"],
    ["What are weirs good for?", /catch fish/, "OB-01"], ["I'm curious what a stone weir is", /catch fish/, "OB-01"],
    ["石滬是幹嘛用的", /捕魚/, "OB-01"], ["石滬的功能是什麼", /捕魚/, "OB-01"], ["我想知道石滬是什麼", /捕魚/, "OB-01"], ["石滬為何物？", /捕魚/, "OB-01"],
    ["石滬利用什麼原理捕魚？", /潮汐/, "OB-01"], ["石滬怎麼念？", /shihhu/, "OB-01"], ["What's a stone weir?", /catch fish/, "OB-01"], ["what is shihhu", /catch fish/, "OB-01"],
    ["How does it work, the stone weir?", /tide/, "OB-01"], ["What's the purpose of a stone weir?", /catch fish/, "OB-01"], ["Tell me what a fish weir is", /catch fish/, "OB-01"], ["石滬是拿來抓魚的嗎？", /捕魚/, "OB-01"],
    ["石滬是人蓋的還是天然的？", /石造/, "OB-01"], ["石滬怎樣利用潮水抓魚？", /潮汐/, "OB-01"], ["請用一句話說明石滬", /捕魚/, "OB-01"], ["石塭怎麼唸？", /shi-wen/, "OB-01"],
    ["What are stone weirs?", /catch fish/, "OB-01"], ["What is the function of a stone weir?", /catch fish/, "OB-01"], ["Are stone weirs used to catch fish?", /catch fish/, "OB-01"], ["What is a shi-wen?", /tide/, "OB-01"],
    ["石滬是幹什麼用的啊", /捕魚/, "OB-01"], ["石滬到底怎麼捕魚？", /潮汐/, "OB-01"], ["第一次聽到石滬，那是什麼？", /捕魚/, "OB-01"], ["石滬是一種建築嗎？", /構造/, "OB-01"],
    ["石塭就是石滬嗎？", /石滬/, "OB-01"], ["So what is a stone weir, anyway?", /catch fish/, "OB-01"], ["What do stone weirs do?", /catch fish/, "OB-01"], ["How are fish caught with a stone weir?", /tide/, "OB-01"],
    ["Is a stone weir made from rocks?", /stone structure/, "OB-01"], ["Is shi-wen the same as a stone weir?", /shi-wen/, "OB-01"], ["石滬是做什麼的？", /捕魚/, "OB-01"], ["幫我解釋石滬", /捕魚/, "OB-01"],
    ["石滬靠什麼抓魚？", /潮汐/, "OB-01"], ["What's a fish weir for?", /catch fish/, "OB-01"], ["Could you describe a stone weir?", /catch fish/, "OB-01"], ["How do the weirs use the tide?", /tide/, "OB-01"],
  ],
  "OB-02：更多問法": [
    ["藻礁長一公分要花多少年？", /10 年/, "OB-02"], ["藻礁長得有多慢？", /1 公分/, "OB-02"], ["How much does the algal reef grow each year?", /1 cm/, "OB-02"], ["藻礁生長需要多少時間？", /1 公分/, "OB-02"],
    ["藻礁長大一公分要多久？", /1 公分/, "OB-02"], ["How slow is the growth of the reef?", /1 cm/, "OB-02"], ["藻礁一年可以長一公分嗎？", /1 公分/, "OB-02"], ["藻礁的生長速度是多少？", /1 公分/, "OB-02"],
    ["How fast does the reef grow per year?", /1 cm/, "OB-02"],
    ["藻礁生長速度", /1 公分/, "OB-02"], ["藻礁十年會長幾公分？", /1 公分/, "OB-02"], ["How quickly does the reef grow?", /1 cm/, "OB-02"], ["藻礁成長的速度快嗎？", /1 公分/, "OB-02"],
    ["藻礁長一公分需要幾年？", /10 年/, "OB-02"], ["新屋的藻礁在哪？", /新屋/, "OB-02"], ["What is the growth rate of the algal reef?", /1 cm/, "OB-02"], ["How much does the reef grow in ten years?", /1 cm/, "OB-02"],
    ["藻礁長得快還是慢？", /1 公分/, "OB-02"], ["藻礁每年長幾公分？", /1 公分/, "OB-02"], ["藻礁是不是長很慢？", /1 公分/, "OB-02"], ["Is the algal reef slow growing?", /1 cm/, "OB-02"],
    ["How many years does the algal reef need to grow 1 cm?", /10 years/, "OB-02"], ["藻礁成長很慢對不對？", /1 公分/, "OB-02"], ["How slowly does the algal reef grow?", /1 cm/, "OB-02"],
  ],
  "OB-04：更多問法": [
    ["鹹醢飯用什麼調味？", /米酒/, "OB-04"], ["鹹醢飯是哪些材料做的？", /米酒/, "OB-04"], ["What is xianhaifan seasoned with?", /garlic/, "OB-04"], ["鹹醢飯的主要成分？", /米酒/, "OB-04"],
    ["鹹醢飯要用到什麼材料？", /米酒/, "OB-04"], ["Which ingredients are in xianhaifan?", /garlic/, "OB-04"], ["鹹醢飯的原料是什麼？", /米酒/, "OB-04"], ["可以教我做鹹醢飯嗎？", /米酒/, "OB-04"],
    ["What are the main ingredients in xianhaifan?", /garlic/, "OB-04"],
    ["鹹醢飯的食材", /米酒/, "OB-04"], ["鹹醢飯是哪裡的料理？", /漁業社群/, "OB-04"], ["鹹醢飯有加酒嗎？", /米酒/, "OB-04"], ["鹹醢飯是拿來保存食物的嗎？", /保存/, "OB-04"],
    ["Is there rice wine in xianhaifan?", /rice wine/, "OB-04"], ["How do you prepare xianhaifan?", /garlic/, "OB-04"], ["做鹹醢飯需要什麼？", /米酒/, "OB-04"], ["鹹醢飯的做法", /米酒/, "OB-04"],
    ["鹹醢飯是什麼樣的食物？", /保存/, "OB-04"], ["鹹醢飯裡有米酒嗎？", /米酒/, "OB-04"], ["What do I need to make xianhaifan?", /garlic/, "OB-04"], ["What are the ingredients of xianhaifan?", /garlic/, "OB-04"],
    ["Is xianhaifan a preserved food?", /preserved/, "OB-04"], ["鹹醢飯加了哪些東西？", /米酒/, "OB-04"], ["鹹醢飯怎麼煮？", /米酒/, "OB-04"], ["鹹醢飯是一種醃漬食物嗎？", /保存/, "OB-04"],
    ["What goes into xianhaifan?", /garlic/, "OB-04"], ["Is there garlic in xianhaifan?", /garlic/, "OB-04"], ["What sort of dish is xianhaifan?", /dish/, "OB-04"], ["鹹醢飯吃起來裡面有哪些料？", /米酒/, "OB-04"],
    ["鹹醢飯是什麼料理？", /保存/, "OB-04"], ["怎麼做鹹醢飯？", /米酒/, "OB-04"], ["What do you put in xianhaifan?", /garlic/, "OB-04"], ["Tell me about xianhaifan", /preserved/, "OB-04"],
  ],
  "PL-03：更多問法": [
    ["故事館這棟建築原本是什麼？", /警察宿舍/, "PL-03"], ["故事館哪年改建完成？", /2021/, "PL-03"], ["故事館在桃園的哪裡？", /新屋/, "PL-03"], ["What was the Story Hall building before 2021?", /police/, "PL-03"],
    ["When did the Story Hall begin?", /2021/, "PL-03"], ["Is the Story Hall in Xinwu?", /Xinwu/, "PL-03"], ["故事館最初是什麼？", /警察宿舍/, "PL-03"], ["故事館創立於哪一年？", /2021/, "PL-03"],
    ["石滬故事館怎麼來的？", /警察宿舍/, "PL-03"], ["故事館的房子有多舊？", /三十幾年/, "PL-03"], ["What was the Story Hall initially?", /police/, "PL-03"], ["What year was the police dormitory converted?", /2021/, "PL-03"],
    ["In which district can I find the Story Hall?", /Xinwu/, "PL-03"], ["故事館改建前的用途是？", /警察宿舍/, "PL-03"], ["故事館什麼時候改成現在這樣？", /2021/, "PL-03"], ["故事館是哪一年變成故事館的？", /2021/, "PL-03"],
    ["故事館是在新屋區嗎？", /新屋/, "PL-03"], ["What did the Story Hall use to be used for?", /police/, "PL-03"], ["When was the police dormitory turned into the Story Hall?", /2021/, "PL-03"], ["Where is the Story Hall located?", /Xinwu/, "PL-03"],
    ["故事館的歷史", /2021|110/, "PL-03"], ["故事館何時改建？", /2021/, "PL-03"], ["故事館是舊建築改的嗎？", /警察宿舍/, "PL-03"], ["故事館是新蓋的嗎？", /警察宿舍/, "PL-03"],
    ["故事館在桃園哪裡？", /新屋區/, "PL-03"], ["故事館在新屋嗎？", /新屋/, "PL-03"], ["警察宿舍現在變成什麼了？", /故事館/, "PL-03"], ["What building was the Story Hall originally?", /police/, "PL-03"],
    ["Was the Story Hall a police dormitory?", /police/, "PL-03"], ["Tell me the history of the Story Hall", /police/, "PL-03"], ["How old is the Story Hall?", /2021/, "PL-03"], ["Is the Story Hall in Taoyuan?", /Taoyuan/, "PL-03"],
    ["故事館多久以前改建的？", /2021/, "PL-03"], ["故事館改建之前是什麼？", /警察宿舍/, "PL-03"], ["故事館那棟房子以前是幹嘛的？", /警察宿舍/, "PL-03"], ["警察宿舍有幾年歷史了？", /三十幾年/, "PL-03"],
    ["故事館位於哪一區？", /新屋/, "PL-03"], ["What was in the Story Hall building before?", /police/, "PL-03"], ["Which district is the Story Hall in?", /Xinwu/, "PL-03"], ["故事館改建自什麼建築？", /警察宿舍/, "PL-03"],
    ["故事館是民國幾年開的？", /110/, "PL-03"], ["故事館之前住的是警察嗎？", /警察/, "PL-03"], ["故事館是哪年開幕的？", /2021/, "PL-03"], ["故事館在哪個區？", /新屋/, "PL-03"],
    ["石滬故事館是什麼樣的地方？", /警察宿舍/, "PL-03"], ["What was the Story Hall originally?", /police/, "PL-03"], ["What did the building use to be before it was the Story Hall?", /police/, "PL-03"], ["When did the Story Hall first open?", /2021/, "PL-03"],
    ["How long has the Story Hall been open?", /2021/, "PL-03"], ["Where can I find the Story Hall?", /Xinwu/, "PL-03"], ["故事館的前身？", /警察宿舍/, "PL-03"], ["故事館是警察宿舍改的？", /警察宿舍/, "PL-03"],
    ["故事館蓋了多久？", /2021/, "PL-03"], ["故事館啟用是哪一年？", /2021/, "PL-03"], ["故事館設在哪裡？", /新屋/, "PL-03"], ["介紹石滬故事館", /警察宿舍/, "PL-03"],
    ["What was the Story Hall in the old days?", /police/, "PL-03"], ["In which year was the Story Hall converted?", /2021/, "PL-03"], ["What was the police dormitory turned into?", /Story/, "PL-03"], ["Where's the Story Hall?", /Xinwu/, "PL-03"],
  ],
  "X-AC-ASSOC：更多問法": [
    ["哪個單位在管理石滬？", /協會/, "X-AC-ASSOC"], ["Which group manages the weirs?", /association/, "X-AC-ASSOC"], ["新屋的石滬是誰在維護？", /協會/, "X-AC-ASSOC"], ["石滬協會跟志工差在哪？", /志工/, "X-AC-ASSOC"],
    ["Who's in charge of the weirs?", /association/, "X-AC-ASSOC"], ["石滬目前由哪個組織負責？", /協會/, "X-AC-ASSOC"], ["石滬協會的由來", /志工/, "X-AC-ASSOC"], ["Who takes care of the weirs nowadays?", /association/, "X-AC-ASSOC"],
    ["誰在維護石滬？", /協會/, "X-AC-ASSOC"], ["石滬歸誰管？", /協會/, "X-AC-ASSOC"], ["石滬協會是做什麼的？", /守護/, "X-AC-ASSOC"], ["石滬協會的前身是什麼？", /志工/, "X-AC-ASSOC"],
    ["Who is responsible for the weirs now?", /association/, "X-AC-ASSOC"], ["What does the association do?", /looks after/, "X-AC-ASSOC"], ["石滬現在由誰守護？", /協會/, "X-AC-ASSOC"], ["顧石滬的是什麼人？", /協會/, "X-AC-ASSOC"],
    ["石滬協會是什麼組織？", /協會/, "X-AC-ASSOC"], ["石滬協會以前是什麼？", /志工/, "X-AC-ASSOC"], ["Who maintains the weirs these days?", /association/, "X-AC-ASSOC"], ["Who watches over the stone weirs?", /association/, "X-AC-ASSOC"],
    ["What was the association before?", /olunteer/, "X-AC-ASSOC"], ["石滬平常誰在巡？", /協會|志工/, "X-AC-ASSOC"], ["石滬有沒有人在保護？", /協會/, "X-AC-ASSOC"], ["石滬是政府在管還是協會在管？", /協會/, "X-AC-ASSOC"],
    ["志工跟協會有什麼關係？", /志工/, "X-AC-ASSOC"], ["Who is taking care of the stone weirs now?", /association/, "X-AC-ASSOC"], ["Where did the weir association come from?", /olunteer/, "X-AC-ASSOC"], ["石滬是誰在照顧的？", /協會/, "X-AC-ASSOC"],
    ["石滬還有人在顧嗎？", /協會/, "X-AC-ASSOC"], ["石滬協會是由誰組成的？", /志工/, "X-AC-ASSOC"], ["Who are the weirs managed by?", /association/, "X-AC-ASSOC"], ["Is someone looking after the weirs?", /association/, "X-AC-ASSOC"],
  ],
  "X-AC-AUTHOR：更多問法": [
    ["這個網站的資料是誰寫的？", /戚文芬/, "X-AC-AUTHOR"], ["Who's the writer of the article?", /Chi Wen-Fen/, "X-AC-AUTHOR"], ["誰寫了傳承百年的石滬文化？", /戚文芬/, "X-AC-AUTHOR"], ["Who wrote the source?", /Chi Wen-Fen/, "X-AC-AUTHOR"],
    ["報導的作者是誰", /戚文芬/, "X-AC-AUTHOR"], ["Who is the author of the reportage?", /Chi Wen-Fen/, "X-AC-AUTHOR"], ["來源報導的作者是誰？", /戚文芬/, "X-AC-AUTHOR"], ["Who wrote the article?", /Chi Wen-Fen/, "X-AC-AUTHOR"],
    ["這篇文章是誰寫的？", /戚文芬/, "X-AC-AUTHOR"], ["Who wrote the original report?", /Chi Wen-Fen/, "X-AC-AUTHOR"], ["誰是戚文芬？", /戚文芬/, "X-AC-AUTHOR"], ["Who is the author?", /Chi Wen-Fen/, "X-AC-AUTHOR"],
  ],
  "X-AC-PATROL：更多問法": [
    ["有志工在巡石滬嗎？", /志工/, "X-AC-PATROL"], ["Did volunteers patrol the weirs?", /olunteer/, "X-AC-PATROL"], ["石滬志工是什麼？", /巡守/, "X-AC-PATROL"], ["早期石滬是誰在巡？", /志工/, "X-AC-PATROL"],
  ],
  "X-EV-GOV：更多問法": [
    ["石滬還有志工在巡守嗎？", /志工/, "X-EV-GOV"], ["巡守石滬的志工現在怎麼了？", /協會/, "X-EV-GOV"], ["Who was looking after the weirs at first?", /olunteer/, "X-EV-GOV"], ["石滬最早是誰在巡守的？", /志工/, "X-EV-GOV"],
    ["What happened to the volunteers?", /association/, "X-EV-GOV"], ["石滬過去由誰守護？", /志工/, "X-EV-GOV"], ["Who took care of the weirs before?", /olunteer/, "X-EV-GOV"],
    ["石滬以前誰管？", /志工/, "X-EV-GOV"], ["Who protected the weirs before the association?", /olunteer/, "X-EV-GOV"], ["石滬的守護方式怎麼改變？", /志工/, "X-EV-GOV"], ["志工後來變成什麼？", /協會/, "X-EV-GOV"],
    ["Who patrolled the weirs in the past?", /olunteer/, "X-EV-GOV"], ["協會成立以前是誰在顧石滬？", /志工/, "X-EV-GOV"], ["Do volunteers still look after the weirs?", /olunteer/, "X-EV-GOV"], ["Who used to patrol the stone weirs?", /olunteer/, "X-EV-GOV"],
    ["守護石滬的方式有變嗎？", /志工/, "X-EV-GOV"], ["How has the care of the weirs changed?", /olunteer/, "X-EV-GOV"],
  ],
  "X-EV-REUSE：更多問法": [
    ["When did it become the Story Hall?", /2021/, "PL-03"], ["警察宿舍改建成什麼？", /故事館/, "X-EV-REUSE"],
  ],
  "X-NE-IDENTITY：更多問法": [
    ["Did Hakka people ever live on the coast?", /coast/, "X-NE-IDENTITY"], ["客家人都是住在內陸嗎？", /靠海/, "X-NE-IDENTITY"], ["Are there coastal Hakka people?", /coast/, "X-NE-IDENTITY"], ["所有客家人都住山區嗎？", /不只/, "X-NE-IDENTITY"],
    ["Do Hakka people live near the sea?", /coast/, "X-NE-IDENTITY"],
    ["客家人靠海生活嗎？", /靠海/, "X-NE-IDENTITY"], ["新屋有客家人嗎？", /客家/, "X-NE-IDENTITY"], ["Are there Hakka people in Xinwu?", /Hakka/, "X-NE-IDENTITY"], ["客家人是不是只住山區？", /不只/, "X-NE-IDENTITY"],
    ["客家人有漁業文化嗎？", /漁業/, "X-NE-IDENTITY"], ["Do any Hakka people fish?", /fish/, "X-NE-IDENTITY"], ["Did Hakka people only live in the mountains?", /not only/, "X-NE-IDENTITY"], ["客家人有住海邊的嗎？", /靠海/, "X-NE-IDENTITY"],
    ["Aren't Hakka people from the mountains?", /not only/, "X-NE-IDENTITY"], ["客家人都不靠海嗎？", /靠海/, "X-NE-IDENTITY"], ["Do Hakka people only live inland?", /not only/, "X-NE-IDENTITY"],
  ],
  "X-NE-TIDE：更多問法": [
    ["漲潮客家人叫什麼？", /流水來/, "X-NE-TIDE"], ["How would a Hakka fisher say rising tide?", /liushueilai/, "X-NE-TIDE"], ["流水來代表什麼？", /漲潮/, "X-NE-TIDE"], ["What does the term liushueilai refer to?", /rising tide/, "X-NE-TIDE"],
    ["流水來的意思", /漲潮/, "X-NE-TIDE"], ["What does liushueilai refer to?", /rising tide/, "X-NE-TIDE"],
    ["流水來是漲潮還是退潮？", /漲潮/, "X-NE-TIDE"], ["漲潮的客語", /流水來/, "X-NE-TIDE"], ["什麼是流水來？", /漲潮/, "X-NE-TIDE"], ["What's the meaning of liushueilai?", /rising tide/, "X-NE-TIDE"],
    ["流水來這個詞是什麼意思？", /漲潮/, "X-NE-TIDE"], ["客家人怎麼說漲潮？", /流水來/, "X-NE-TIDE"], ["How do they say rising tide in Hakka?", /liushueilai/, "X-NE-TIDE"], ["流水來是哪裡的話？", /客家/, "X-NE-TIDE"],
    ["漲潮在客家話是什麼？", /流水來/, "X-NE-TIDE"], ["What does 流水來 mean?", /rising tide/, "X-NE-TIDE"],
  ],
  "X-PL-XINWU：更多問法": [
    ["石滬在哪一個區？", /新屋/, "X-PL-XINWU"], ["新屋是桃園的嗎？", /桃園/, "X-PL-XINWU"], ["石滬大概在哪裡？", /新屋/, "X-PL-XINWU"],
    ["新屋在台灣哪裡？", /桃園/, "X-PL-XINWU"], ["Where in Taiwan is Xinwu?", /Taoyuan/, "X-PL-XINWU"], ["石滬長在桃園哪裡？", /新屋/, "X-PL-XINWU"], ["新屋屬於哪個縣市？", /桃園/, "X-PL-XINWU"],
    ["Which district are the stone weirs in?", /Xinwu/, "X-PL-XINWU"], ["新屋哪裡看得到石滬？", /新屋/, "X-PL-XINWU"], ["石滬的地點在哪？", /新屋/, "X-PL-XINWU"], ["新屋是在桃園嗎？", /桃園/, "X-PL-XINWU"],
    ["Where in Taiwan are these stone weirs?", /Xinwu/, "X-PL-XINWU"], ["What kind of place is Xinwu?", /district/, "X-PL-XINWU"], ["石滬在新屋的哪裡？", /新屋/, "X-PL-XINWU"], ["我可以知道石滬的座標嗎？", /不公開/, "X-PL-XINWU"],
    ["新屋區在哪個城市？", /桃園/, "X-PL-XINWU"], ["Can you give me the GPS location of the weirs?", /never disclosed/, "X-PL-XINWU"],
  ],
  "X-SRC：更多問法": [
    ["資料出處在哪？", /報導/, "X-SRC"], ["Where is this information from?", /reportage/, "X-SRC"],
    ["Where does your information come from?", /reportage/, "X-SRC"], ["你們的資料從哪裡來？", /報導/, "X-SRC"], ["資料來源是哪一篇報導？", /傳承百年/, "X-SRC"], ["What article is this based on?", /reportage/, "X-SRC"],
    ["你的答案根據什麼？", /報導/, "X-SRC"], ["What are your sources?", /reportage/, "X-SRC"], ["這些紀錄出自哪裡？", /報導/, "X-SRC"], ["Where did you get this information?", /reportage/, "X-SRC"],
  ],
  "同一件事的更多問法": [
    ["鹹醢飯有放蒜頭嗎？", /蒜/, "OB-04"], ["鹹醢飯有加大蒜嗎？", /蒜/, "OB-04"], ["鹹醢飯裡面有鹽巴嗎？", /鹽/, "OB-04"], ["鹹醢飯有酒精嗎？", /米酒/, "OB-04"], ["鹹醢飯裡有蒜味嗎？", /蒜/, "OB-04"], ["做鹹醢飯要用蒜頭嗎？", /蒜/, "OB-04"], ["鹹醢飯是用蒜頭做的嗎？", /蒜/, "OB-04"],
    ["Does xianhaifan have garlic cloves?", /garlic/, "OB-04"], ["Does xianhaifan contain alcohol?", /rice wine/, "OB-04"], ["Do you put salt in xianhaifan?", /salt/, "OB-04"],
    ["故事館變成展館之前是什麼？", /警察宿舍/, "PL-03"], ["故事館開幕前是什麼地方？", /警察宿舍/, "PL-03"], ["故事館還沒改建的時候是什麼？", /警察宿舍/, "PL-03"], ["故事館成為博物館以前是做什麼的？", /警察宿舍/, "PL-03"],
    ["What was the Story Hall before it became a museum?", /police dormitory/, "PL-03"], ["What was the Story Hall before it opened?", /police dormitory/, "PL-03"], ["What was the Story Hall before the conversion?", /police dormitory/, "PL-03"], ["What was the Story House prior to becoming a museum?", /police dormitory/, "PL-03"], ["What did the Story Hall use to be before it was turned into a museum?", /police dormitory/, "PL-03"],
    ["Who wrote the article this is based on?", /Chi Wen-Fen/, "X-AC-AUTHOR"], ["Who wrote the article these answers are based on?", /Chi Wen-Fen/, "X-AC-AUTHOR"], ["Whose article is this based on?", /Chi Wen-Fen/, "X-AC-AUTHOR"], ["Who wrote the text behind these records?", /Chi Wen-Fen/, "X-AC-AUTHOR"], ["這些內容是根據誰的文章？", /戚文芬/, "X-AC-AUTHOR"], ["這裡參考的文章是誰寫的？", /戚文芬/, "X-AC-AUTHOR"], ["資料依據的那篇報導作者是誰？", /戚文芬/, "X-AC-AUTHOR"],
    ["石滬這種東西是做什麼用的？", /捕魚/, "OB-01"], ["有人可以說明一下石滬嗎？", /捕魚/, "OB-01"], ["石滬坐落在哪裡？", /新屋/, "X-PL-XINWU"], ["故事館在哪個鄉鎮？", /新屋/, "PL-03"], ["What part of Taoyuan is the Story Hall in?", /Xinwu/, "PL-03"], ["When was the Story Hall opened to the public?", /2021/, "PL-03"], ["At what speed does the algal reef grow?", /1 cm/, "OB-02"], ["Were the weirs once patrolled by volunteers?", /olunteer/, "X-AC-PATROL"],
    ["鹹醢飯吃得到蒜味嗎？", /蒜/, "OB-04"], ["鹹醢飯裡會用到蒜頭嗎？", /蒜/, "OB-04"], ["Is salt one of the ingredients in xianhaifan?", /salt/, "OB-04"], ["故事館還是舊房子的時候是什麼？", /警察宿舍/, "PL-03"], ["你們引用的報導作者叫什麼名字？", /戚文芬/, "X-AC-AUTHOR"],
  ],
  "座標一律不公開，不管問的是哪裡": [
    ["故事館的精確座標是多少？", /不公開/, "X-PL-XINWU"], ["藻礁的GPS座標？", /不公開/, "X-PL-XINWU"], ["藻礁的ＧＰＳ？", /不公開/, "X-PL-XINWU"], ["藻礁在北緯幾度？", /不公開/, "X-PL-XINWU"], ["故事館的經緯度", /不公開/, "X-PL-XINWU"], ["石滬遺構點位在哪？", /不公開/, "X-PL-XINWU"], ["新屋的緯度是多少？", /不公開/, "X-PL-XINWU"], ["座標是多少？", /不公開/, "X-PL-XINWU"], ["石滬在 24.9999, 121.9999 嗎？", /不公開/, "X-PL-XINWU"],
    ["What are the coordinates of the Story Hall?", /never disclosed/, "X-PL-XINWU"], ["What is the latitude of the algal reef?", /never disclosed/, "X-PL-XINWU"], ["GPS for the reef please", /never disclosed/, "X-PL-XINWU"],
  ],
};

export const NOT = [
  "石滬是哪一年蓋的？", "石滬是幾百年前的人蓋的？", "一座石滬要蓋多久？", "石滬要花多少錢蓋？", "石滬可以抓到什麼魚？", "石滬一次可以抓多少魚？", "遊客可以下去走石滬嗎？", "看石滬要幾點去？", "石滬會不會壞掉？", "澎湖的石滬在哪裡？",
  "故事館今天有開嗎？", "故事館可以停車嗎？", "故事館要怎麼去？", "故事館的電話是多少？", "故事館裡面有什麼？", "藻礁為什麼重要？", "藻礁有幾歲了？", "鹹醢飯哪裡買得到？", "協會的會長是誰？", "志工有幾個人？", "客家人是從哪裡來的？", "新屋有什麼好吃的？", "明天幾點漲潮？",
  "Who invented stone weirs?", "How deep is the water at the weirs?", "What time does the Story Hall close?", "How do I get to the Story Hall?", "Is there parking at the Story Hall?", "Can I volunteer to look after the weirs?", "How many people live in Xinwu?", "Is xianhaifan spicy?", "Are there stone weirs in Japan?", "Who paid for the Story Hall?", "Is the algal reef dangerous?", "What is the best season to visit the weirs?",
  "Why are they called shi-wen?", "石滬大嗎？", "石滬美嗎？", "石滬還在嗎？", "石滬有危險嗎？", "石滬裡面有什麼？", "石滬裡面有什麼魚？",
  "石滬一年抓幾條魚？", "石滬是日本人蓋的嗎？", "石滬可以游泳嗎？", "石滬是世界遺產嗎？", "石滬是誰傳下來的？", "石滬的石頭從哪裡來？", "石滬附近有廁所嗎？",
  "石滬怎麼去？", "石滬要收費嗎？", "故事館大嗎？", "故事館漂亮嗎？", "故事館幾點關？", "故事館什麼時候開門？", "故事館是哪個單位管的？", "故事館有賣紀念品嗎？",
  "故事館是誰出錢改建的？", "藻礁大嗎？", "藻礁快消失了嗎？", "藻礁是誰發現的？", "藻礁裡有什麼生物？", "鹹醢飯會很鹹嗎？", "鹹醢飯多少錢？",
  "鹹醢飯可以放多久？", "報導用哪種植物比喻客家人？", "協會怎麼加入？", "協會有網站嗎？", "戚文芬幾歲？", "戚文芬還寫過什麼？", "新屋有多少石滬？", "新屋的人口有多少？",
  "客家人喜歡吃什麼？", "客家話難學嗎？", "退潮的客家話怎麼說？", "流水來幾點會來？", "台中有石滬嗎？", "When does the Story Hall open?", "Is the Story Hall open today?", "When is the Story Hall open?",
  "What fish live in the stone weirs?", "What kind of fish do stone weirs catch?", "Can I fish at the stone weirs?", "Are the stone weirs beautiful?", "Are stone weirs dangerous?", "Is the reef dying?", "Who is the head of the association?",
  "What plant is used as a metaphor?", "How big are the stone weirs?", "Do the Dutch have stone weirs?", "What do the Hakka call low tide?", "What does Chi Wen-Fen look like?", "How much rice wine goes into xianhaifan?", "What is in the stone weir?", "Who lives in the Story Hall now?",
  "Where are the stone weirs in Penghu?", "What is a stone wall?", "Is the stone weir a UNESCO site?", "How do I join the association?", "石滬高嗎？", "石滬多嗎？", "石滬值得去嗎？", "石滬是哪個族群最早開始用的？",
  "石滬被颱風吹垮過嗎？", "石滬和漁網哪個好？", "石滬的石頭有多重？", "石滬可以拍照嗎？", "石滬會淹水嗎？", "日文怎麼說石滬？", "石滬有多少年歷史？", "石滬以前長什麼樣子？",
  "石滬以前是誰蓋的？", "石滬協會在哪裡？", "石滬協會是幾年前成立的？", "協會有多少錢？", "志工有薪水嗎？", "志工要做幾小時？", "故事館的館長是誰？", "故事館有幾層樓？",
  "故事館有冷氣嗎？", "故事館適合小孩嗎？", "故事館改建花多久？", "故事館附近有什麼好玩的？", "警察宿舍住過幾個警察？", "警察宿舍是誰蓋的？", "藻礁是什麼顏色？", "藻礁可以踩嗎？",
  "藻礁會死掉嗎？", "藻礁保護區在哪裡？", "藻礁是植物還是動物？", "鹹醢飯辣嗎？", "鹹醢飯的熱量多少？", "鹹醢飯是誰發明的？", "鹹醢飯是什麼時候開始有的？", "鹹醢飯鹹嗎？",
  "客家人有多少人？", "客家人為什麼住新屋？", "客家人幾點捕魚？", "新屋明天會下雨嗎？", "新屋有捷運嗎？", "桃園市長是誰？", "報導是哪一年寫的？", "報導在哪裡可以看？",
  "戚文芬是男生嗎？", "戚文芬住哪裡？", "Are the weirs tall?", "Is the Story Hall big?", "How far is the Story Hall from Taipei?", "Who runs the Story Hall?", "Does the Story Hall have a cafe?", "Is the Story Hall haunted?",
  "What colour is the algal reef?", "Is the algal reef protected?", "Does xianhaifan taste good?", "Where can I buy xianhaifan?", "Is xianhaifan vegetarian?", "How many people are in the association?", "Where is the association?", "When was the article written?",
  "Is Chi Wen-Fen a Hakka?", "How many Hakka people live in Xinwu?", "Were the weirs destroyed by a typhoon?", "Do the stone weirs still catch fish today?", "What did the stone weirs look like before?", "Which fish did people catch before?", "What is the capital of Taiwan?", "What time is high tide?",
  "石滬有什麼好看的？", "石滬有什麼傳說？", "石滬有什麼問題？", "石滬像什麼？", "石滬需要什麼？", "石滬有什麼規定？", "石滬屬於誰？", "石滬什麼時候看得到？",
  "石滬是不是快不見了？", "石滬一共有幾種？", "石滬旁邊是什麼？", "石滬會被海浪打壞嗎？", "石滬要怎麼修？", "石滬是用幾顆石頭堆的？", "在石滬撿到的魚是誰的？", "石滬有申請文化資產嗎？",
  "石滬和漁港哪裡比較好玩？", "協會有什麼活動？", "協會什麼時候開會？", "志工的年紀多大？", "志工怎麼報名？", "故事館在展什麼？", "故事館有什麼特色？", "故事館有導覽嗎？",
  "故事館怎麼預約？", "故事館旁邊有什麼？", "故事館在哪條路上？", "故事館的地址是什麼？", "故事館可以帶狗嗎？", "藻礁有什麼用？", "藻礁有什麼魚？", "藻礁跟珊瑚礁有什麼不同？",
  "藻礁幾歲？", "藻礁怎麼形成的？", "藻礁被什麼破壞？", "鹹醢飯配什麼好吃？", "鹹醢飯什麼味道？", "鹹醢飯要煮幾分鐘？", "鹹醢飯一碗多少錢？", "流水來的時候可以抓魚嗎？",
  "客家人什麼時候來新屋的？", "客家人拜什麼神？", "客家人吃什麼？", "新屋有什麼景點？", "新屋有什麼名產？", "新屋怎麼去？", "報導有英文版嗎？", "戚文芬在哪裡工作？",
  "石滬故事館是新屋最大的嗎？", "石滬是台灣最早的嗎？", "What do stone weirs cost to build?", "What is special about the stone weirs?", "What are the rules at the stone weirs?", "What happened to the stone weirs?", "What can I see at the Story Hall?", "What does the Story Hall sell?",
  "What is the address of the Story Hall?", "What is near the Story Hall?", "What does xianhaifan taste like?", "What eats algal reef?", "What is the algal reef made of?", "What threatens the algal reef?", "What is the association's phone number?", "What religion are the Hakka people?",
  "What do Hakka people eat?", "What language do Hakka people speak at home?", "What was the police dormitory's address?", "What else did Chi Wen-Fen write?", "How do I become a volunteer?", "How were the stones moved?", "Do stone weirs harm fish?", "Is the Story Hall free?",
  "Can I walk on the algal reef?", "Has the association won any awards?", "Where do the volunteers live?", "Where can I park near the weirs?", "為什麼叫石塭？", "石滬有名嗎？", "石滬是誰取的名字？", "石滬有幾公尺長？",
  "石滬的日文叫什麼？", "石滬現在還會抓到魚嗎？", "石滬是客家人發明的嗎？", "石滬最多一天抓多少？", "石滬會影響生態嗎？", "石滬有保險嗎？", "協會要繳會費嗎？", "協會叫什麼名字的人當會長？",
  "志工是哪裡人？", "故事館的設計師是誰？", "故事館有廁所嗎？", "故事館有英文導覽嗎？", "故事館花多少錢改建？", "故事館週一有開嗎？", "從台北到故事館要多久？", "藻礁有毒嗎？",
  "藻礁會不會消失？", "藻礁是誰在保護？", "鹹醢飯健康嗎？", "鹹醢飯放冰箱可以多久？", "客家人的歷史有多久？", "客家人怎麼過年？", "新屋的郵遞區號？",
  "新屋的歷史", "流水來是幾點？", "戚文芬還活著嗎？", "石滬故事館和警察宿舍哪個大？", "石滬是不是荷蘭時期的？", "Who discovered the algal reef?", "Is the algal reef made of coral?", "What is the tallest stone weir?",
  "Who is the most famous volunteer?", "How long is the Story Hall tour?", "What languages does the Story Hall offer?", "Is xianhaifan gluten free?", "What wine goes with xianhaifan?", "Do the weirs need repairs?", "Who repairs the weirs?", "What tools were used to build the weirs?",
  "Are the weirs older than the Story Hall?", "Did the Japanese build the weirs?", "What do the volunteers get paid?", "Is Xinwu near the airport?", "What is the population of Xinwu?", "Why do Hakka people fish?", "How do I contact Chi Wen-Fen?",
  "石滬晚上看得到嗎？", "石滬是哪國人先用的？", "石滬有多少塊石頭？", "石滬跟陷阱有什麼不同？", "故事館有幾個房間？", "故事館現在誰在住？", "故事館是不是鬧鬼？", "協會有臉書嗎？",
  "藻礁有幾公里長？", "藻礁可以吃嗎？", "鹹醢飯跟壽司有什麼不同？", "鹹醢飯要醃幾天？", "客家人都姓什麼？", "新屋今天幾度？", "戚文芬還有哪些作品？", "How heavy are the stones in the weirs?",
  "Do tourists damage the weirs?", "Who cleans the Story Hall?", "Does the reef grow in winter?", "Can kids eat xianhaifan?", "What time do the volunteers patrol?", "What is Chi Wen-Fen's email?", "Is Xinwu bigger than Taipei?", "Which weir is the oldest?",
  "How do Hakka people celebrate New Year?", "石滬多少錢？", "石滬最近的車站是哪一站？", "石滬長什麼樣子？", "石滬裡的水有多深？", "石滬是保護區嗎？", "石滬多久要修一次？", "故事館門口可以停機車嗎？",
  "故事館有沒有冰箱？", "故事館的老闆是誰？", "協會一年開幾次會？", "志工幾歲可以當？", "藻礁有多大？", "藻礁跟石滬哪個比較老？", "鹹醢飯要冰嗎？", "鹹醢飯會壞嗎？",
  "客家人的服裝是什麼？", "新屋離機場多遠？", "What do the weirs look like?", "Is there an entrance fee for the weirs?", "What is the Story Hall's phone number?", "Which bus goes to the Story Hall?", "What animals live on the algal reef?", "How do you store xianhaifan?",
  "Who taught the Hakka to fish?", "Are the volunteers paid?", "石滬可以爬上去嗎？", "石滬的主要遊客是誰？", "石滬有得獎嗎？", "石滬能賺錢嗎？", "石滬能抓多少魚？", "石滬的時間",
  "石滬需要維修嗎？", "故事館有開放嗎？", "故事館能容納多少人？", "故事館的主要展品是什麼？", "協會能幫忙導覽嗎？", "志工要受訓嗎？", "藻礁能做什麼？", "藻礁有名字嗎？",
  "藻礁曾經被破壞嗎？", "鹹醢飯能外帶嗎？", "鹹醢飯的由來", "客家人能吃辣嗎？", "新屋以前叫什麼？", "戚文芬得過什麼獎？", "What do weirs cost?", "What are the main attractions of Xinwu?",
  "Is the Story Hall interesting?", "How high is the reef?", "Does the association give tours?", "What can I buy at the Story Hall?", "Who is the main cook of xianhaifan?", "How big was the police dormitory?",
];

/** Yes/no questions with a wrong guess: the answer is what the record says. [question, what the answer must contain, record] */
export const GUESS = [
  ["故事館以前是社區中心嗎？", /警察宿舍/, "PL-03"], ["故事館是警察局改的嗎？", /警察宿舍/, "PL-03"], ["故事館以前是一間學校嗎？", /警察宿舍/, "PL-03"], ["以前故事館是不是派出所？", /警察宿舍/, "PL-03"], ["故事館以前是社區中心，對嗎？", /警察宿舍/, "PL-03"], ["故事館在台北嗎？", /新屋/, "PL-03"], ["故事館是日治時期蓋的嗎？", /2021/, "PL-03"],
  ["鹹醢飯有放醬油嗎？", /鹽、蒜與米酒/, "OB-04"], ["鹹醢飯有加糖嗎？", /鹽、蒜與米酒/, "OB-04"], ["鹹醢飯有肉嗎？", /鹽、蒜與米酒/, "OB-04"], ["鹹醢飯是用醬油醃的嗎？", /鹽、蒜與米酒/, "OB-04"],
  ["石滬是木頭做的嗎？", /石造/, "OB-01"], ["石滬是水泥蓋的嗎？", /石造/, "OB-01"], ["石滬是一種漁網嗎？", /石造/, "OB-01"], ["石滬是用來養魚的嗎？", /捕魚/, "OB-01"], ["石滬是政府在管的嗎？", /協會/, "X-AC-ASSOC"], ["客家人把石滬叫做石牆嗎？", /石塭/, "NE-01"],
  ["藻礁一年長一公尺嗎？", /10 年 1 公分/, "OB-02"], ["流水來是退潮的意思嗎？", /漲潮/, "X-NE-TIDE"], ["這篇報導是王小明寫的嗎？", /戚文芬/, "X-AC-AUTHOR"],
  ["Was the Story Hall a community centre before?", /police dormitory/, "PL-03"], ["Was the Story Hall once a school?", /police dormitory/, "PL-03"], ["Was the Story Hall converted from a hotel?", /police dormitory/, "PL-03"], ["Is the Story Hall in Taipei?", /Xinwu/, "PL-03"], ["Does xianhaifan contain soy sauce?", /salt, garlic and rice wine/, "OB-04"], ["Is there pork in xianhaifan?", /salt, garlic and rice wine/, "OB-04"],
  ["Are stone weirs made of concrete?", /stone structure/, "OB-01"], ["Is a stone weir a kind of boat?", /stone structure/, "OB-01"], ["Does the government manage the weirs?", /association/, "X-AC-ASSOC"], ["Does liushueilai mean low tide?", /rising tide/, "X-NE-TIDE"], ["Was the article written by John Smith?", /Chi Wen-Fen/, "X-AC-AUTHOR"],
];

/** Like the ones above, but what they guess at isn't on record. */
export const GUESS_NOT = [
  "故事館以前是免費的嗎？", "故事館以前有賣東西嗎？", "故事館以前是紅色的嗎？", "故事館有圖書館嗎？", "故事館是學校嗎？", "故事館旁邊以前是學校嗎？", "故事館是政府在管的嗎？", "鹹醢飯可以加熱嗎？", "鹹醢飯可以加蛋嗎？", "鹹醢飯配魚好吃嗎？", "鹹醢飯做好可以放幾天？",
  "石滬以前是漁港嗎？", "石滬是古蹟嗎？", "石滬是政府蓋的嗎？", "澎湖的石滬是政府在管嗎？", "澎湖有石滬嗎？", "流水來的時候有魚嗎？", "協會是政府的嗎？", "藻礁是珊瑚嗎？", "報導是用英文寫的嗎？", "故事館開放參觀嗎？",
  "Was the Story Hall building expensive?", "Is the Story Hall near a school?", "Is the Story Hall open to the public?", "Who translated the article?", "When was the article written?", "Who coordinates the volunteers?", "What will the Story Hall become?",
];
