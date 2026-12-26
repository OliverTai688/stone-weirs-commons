import { xinwuGuesses } from "@/data/guesses";
import type { Entity, QuestionKind } from "@/lib/types";

/**
 * Which records answer a question as they are written.
 *
 * The demo engine cannot rephrase or reason; it can only show a record. Sharing a word with the question is
 * not enough for that, so a record is shown only when all three hold:
 *  1. it is about the thing asked about,
 *  2. it says what this kind of question asks for (declared on the record: `answers` in the data), and
 *  3. nothing else in the question is missing from it ("the weirs in Penghu" is not a question about Xinwu's).
 * Anything unrecognised counts as not answered.
 *
 * Changing the wordings here? tests/question-table.mjs lists what visitors ask, both what the records say and what they don't.
 */

/**
 * Tried in order, the most telling first. A question can be read in more than one way; the first reading that some
 * record answers completely is the one used, and "unanswered" ends the search.
 * `words` are the question's own words, not things a record must mention.
 */
const KINDS: { kind: QuestionKind | "unanswered"; test: RegExp; words: RegExp }[] = [
  { kind: "unanswered", test: /為什麼|為何(?!物)|怎麼會|原因|\bwhy\b|\breason/, words: /$^/g },
  { kind: "unanswered", test: /(怎麼|如何|可以|想).{0,3}(加入|參加|報名|當)|^(can|could|may) (i|we)\b|\b(join|sign up|become an?)\b/, words: /$^/g },
  // Opening hours and visits, which kinds of fish, which plant: no record goes into these.
  { kind: "unanswered", test: /幾點|開放(?!之?以?前)|開門|開館時間|營業|休館|星期|禮拜|週[一二三四五六日末]|(今天|明天|現在|假日).{0,3}(有開|開嗎|沒開)|\bwhen (does|do|is|are|will|can|should)\b|what time|\bhours\b|\bopen (on|at|now|today|to)\b/, words: /$^/g },
  { kind: "unanswered", test: /(什麼|哪些|哪種|哪一種|哪幾種|種類的?)魚|(什麼|哪種|哪一種|哪個)植物|(what|which)( (kind|type|sort|species)s? of)? (fish|plant)(es|s)?\b(?! (trap|weir))|\bfish\b.*\bspecies\b/, words: /$^/g },
  {
    kind: "speed",
    test: /多快|速度|[長高大].{0,3}[快慢]|(每|一|十|\d+)\s*年.{0,4}長|長.{0,8}(多久|幾年|多少年|多少時間)|(多久|幾年|多少年).{0,6}長|how (fast|quick|slow)|\b(growth )?rate\b|\bspeed\b|how (long|much|many).*\bgrow|\bgrow\w*\b.*\b(slow|fast|quick)|\b(slow|fast|quick)\w*\b.*\bgrow/,
    words: /多快|速度|成長|生長|增長|得?[很較多]?[快慢]|才|花費?|耗|多少年|時間|[長大]大|每|[一二十]|年|長得?|多少|多久|幾|公分|公釐|需要|要|how (fast|quickly|quick|slowly|slow|long|much|many)|\b(what|whats|growth|rate|one|ten|grow(s|n|ing)?|takes?|years?|every|per|each|annually|decades?|need(s|ed)?|cm|centimet(re|er)s?|speed|slow(ly)?|fast|quick(ly)?|very)\b/g,
  },
  { kind: "unanswered", test: /[幾多]少?\s*(公分|公釐|公尺|公里|長|高|寬|深|大|重|厚)|尺寸|面積|how (tall|high|wide|deep|big|large|long|heavy|thick)\b(?! (ago|has|have))|\b(size|height|width|length|depth|weight|area)\b/, words: /$^/g },
  {
    kind: "when",
    test: /(哪|那|幾|什麼|多少)一?(年|時候?|天|月|日期)|年份|何時|多久|多老|[多很]舊|幾(歲|百年|千年)|年代|朝代|時代|世紀|\bwhen\b|(what|which) (year|date|century|era|dynasty|period)|how (old|long)|\b(age|dynasty|century)\b/,
    words: /年.{0,2}開(幕|館|張)?|(哪|那|幾|什麼|多少)一?(年|時候?|天|月|日期)|年份|何時|民國|多久|[多很]舊|房子|變成|改成|現在這樣|歷史|[蓋建]好?|開(幕|館|張)?的|開幕|成立|設立|啟用|落成|完工|完成|創立|\b(when|what|which|years?|date|how|old|long|ago|open(ed)?|turned into|became|become|establish(ed)?|set up|start(ed)?|begin|began|created|built|to the public)\b/g,
  },
  { kind: "unanswered", test: /[幾多]少?\s*(座|個|口|處|種|人|位|條|隻|間|次|字|名|片|件)|多少|數量|數目|總數|how (many|much)|\b(number|amount) of\b|\bcount\b/, words: /$^/g },
  { kind: "author", test: /誰.*(寫|撰)|(寫|撰).*誰|作者|作家|\b(authors?|writers?)\b|\bwho\b.*\bwr(o|i)t|written by|誰的(文章|報導|文字|稿)|\bwhose (article|report|text|writing)/, words: /誰的?|叫?什麼名字|叫什麼|名字|寫|撰寫|作者|根據|依據|參考|引用|採用|背後|(資料|內容|紀錄|回答|答案)|哪位|哪個人|人|作家|網站|原本|原始|原來|\b(who|whom|whose|wrote|written|writes?|by|authors?|writers?|website|site|original(ly)?|based|uses?|used|using|cit(e|es|ed)|refer(s|red|ring)?|rel(y|ies|ied)|behind|come|comes|came|answers?|records?|data|information|content)\b/g },
  {
    kind: "source",
    test: /(從|自|由)?(哪裡|哪兒|哪|何處)來|出自|來源|出處|根據什麼|\breferences?\b|\bwhere (do|did) you get\b|\bwhere\b.*\bfrom\b|參考(了|的是)?什麼|\bsources?\b|come from|based on/,
    words: /是?(從|自|由)?(哪裡|哪兒|哪|何處)來|出自(哪裡|哪)|在?哪裡?|來源|出處|根據|參考|什麼|哪一?篇|網站|\b(what|where|which|get|come|from|based|on|sources?|references?|website|site)\b/g,
  },
  {
    kind: "keeper",
    test: /(誰|哪些?人|什麼人|[有沒]人|專人|哪個|哪些|單位|團體|組織|怎麼|如何|歸|志工|協會|政府).*(管|守護|巡守|巡邏|看守|看管|維護|維繫|照顧|照料|看顧|保護|打理|負責|傳承|傳下|流傳|顧)|(管|守護|巡守|巡邏|看守|看管|維護|維繫|照顧|照料|看顧|保護|打理|負責|傳承|傳下|流傳|顧).*(誰|哪些?人|什麼人|哪個|單位)|\b(who|how|which|whom|any(one|body)|some(one|body)|people|group|organi[sz]ation|volunteers?|association)\b.*\b(manag|maintain|patrol|guard|protect|look(s|ed|ing)? after|(tak(e|es|en|ing)|took) (good )?care|car(e|es|ed|ing) for|in charge|responsible|run|runs|steward|caretaker|custodian|guardian|overs[ae]e|watch(es|ed|ing)? over|keeps?|pass(ed|es)? (it |them )?(down|on))|\b(managed|maintained|patrolled|protected|run) by\b|^(is|are|was|were)\b.*\b(managed|maintained|patrolled|protected|looked after|taken care of)\b/,
    words: /誰|哪些?人|什麼人|有沒有人|[有沒]人|專人|哪個|哪些|單位|團體|組織|怎麼|如何|歸|管理|管|守護|巡守|巡邏|看守|看管|維護|維繫|照顧|照料|看顧|保護|打理|負責|顧|\b(who|how|which|whom|any(one|body)|some(one|body)|by|manag\w*|maintain\w*|patrol\w*|guard\w*|protect\w*|look(s|ed|ing)? after|good|takes?|taken|took|taking|care|cares|caring|in charge|responsible|runs?|steward\w*|once|caretakers?|custodians?|guardians?|overs[ae]es?|watch(es|ed|ing)? over|keeps?|group|organi[sz]ation)\b/g,
  },
  { kind: "unanswered", test: /誰.*(蓋|建|造|砌|做|弄|發明|創|設計|開始|留下|挖|堆|疊)|(蓋|建|造|砌|做|發明|創|設計|開始|留下).*誰|發明|發源|\bwho(m|se)?\b.*\b(buil|invent|ma[dk]e|creat|construct|design|found|start|convert|introduc)|\b(built|invented|made|created|designed|founded|converted) by\b|\b(invent|builder)/, words: /$^/g },
  {
    kind: "origin",
    test: /(志工|協會).*(關係|差在|差別|不同)|由誰.*組成|\bcome from\b|怎麼(來|成立|形成|開始|出現|有)的|如何(成立|形成|開始)|起源|由來|來由|來歷|歷史|\bhow (did|was|were)\b.*\b(start|begin|began|begun|form|establish|come about|come to be|set up)|\borigins?\b|\bhistory\b/,
    words: /怎麼(來|成立|形成|開始|出現|有)|關係|差在哪?|差別|不同|組成|誰|如何(成立|形成|開始)|起源|由來|來由|來歷|歷史|什麼|\b(what|whats|how|start(ed)?|begin|began|begun|form(ed)?|establish(ed)?|come about|come to be|come from|where|set up|origins?|history)\b/g,
  },
  {
    kind: "inside",
    test: /裡.{0,2}有|(裡面?|裡頭|內容物?)(有|是|放|加|包)?(了|含)?(什麼|哪些)|(放|加)了?(什麼|哪些)|[有會要](放|加|下)|吃得到|用到|(放|加|含|用)了?.{1,4}嗎|\bwhat('s| is| are) in\b|^(is|are) there\b.*\bin\b|\bput in(to)?\b|\b(put|add|use|need)\b.*\b(in|to|for|into)\b|\b(used|added|goes) (in|to|for|into)\b|\bin it\b|\b(contains?|have|has|include[sd]?|with)\b/,
    words: /吃起來|吃得到|用到|的時候|下(?=[鹽蒜酒])|(?<=[^做]{1,4})做(?=[的嗎])|^\s*(做|煮)|裡面?|裡頭|料|放|加|含|用|什麼|哪些|東西|\b(what|whats|contains?|have|has|include[sd]?|with|inside|put|into|add(ed)?|need(ed)?|use|one|ingredients?|making|make|cooking)\b/g,
  },
  { kind: "unanswered", test: /裡面?(有|是)什麼|\bwhat('s| is| are) in(side)?\b/, words: /$^/g },
  {
    kind: "recipe",
    test: /(做|煮|煮出).{1,5}(需要|要|用)(準備)?(什麼|哪些)|\bneed\b.*\b(make|cook)\b|(怎麼|如何).*(蓋|建|造|做|砌|煮|製|弄|堆|疊)|[教學].{0,3}(做|煮)|(做法|作法|工法|製程|步驟|食譜)|\bhow\b.*\b(buil|ma[dk]e|construct|cook|prepar|creat)|\brecipe\b/,
    words: /怎麼|如何|需要|要|準備|教|學|用|什麼|哪些|東西|製作|出來|做法|作法|步驟|食譜|做|煮|製|\b(how|what|need|made?|makes?|making|cook\w*|prepar\w*|recipe)\b/g,
  },
  {
    kind: "material",
    test: /是一?[種個]?(建築物?|構造|石頭)嗎|\bmade (from|using)\b|\b(seasoned|flavou?red|composed|consists?)\b|材料|食材|配料|調味|成分|原料|材質|(用|拿)(了|的是)?(什麼|哪些)(東西)?(來)?(做|蓋|造|砌|煮|製|建)|什麼做的|石頭.{0,2}(做|蓋|造|砌|堆|疊)|天然|人工|人造|人蓋|\bnatural\b|\b(hu)?man-?made\b|ingredients?|materials?|\bmade (up )?(of|from|with|out of)\b|what (goes|go) (into|in)\b|what.* (built|made) (of|from|with)/,
    words: /材料|食材|配料|調味料?|成分|原料|材質|一種|用到|需要|建築物?|石頭|天然|人工|人造|人蓋|形成|堆|疊|出|成|用了?|拿|什麼|哪些|東西|需要|來|做|蓋|造|砌|煮|製作?|建|\b(what|which|natural(ly)?|(hu)?man-?made|rocks?|seasoned|flavou?red|composed|consists?|using|one|ingredients?|materials?|made|built|go(es)?|into|with|out|up)\b/g,
  },
  {
    kind: "name",
    test: /怎麼(說|稱呼|叫|唸|念|講|寫)|叫.{1,8}什麼|哪裡人?的(話|詞|用語)|哪一?種(話|語言)|如何稱呼|叫什麼|叫做?什麼|稱.{0,6}(為|作)?什麼|名字|名稱|別名|俗稱|說法|講法|念法|發音|客語|客家話|\bwhat\b.*\b(call|name|word|term)|\b(called|word|term|name)s?\b.*\b(for|in|by)\b|\b(other|another|different|local) (name|word|term)s?\b|how (do|does|would) .*\bsay\b/,
    words: /怎麼|如何|稱呼|哪裡人?的?(?=說法|講法|話|詞|用語)|哪一?種|語言|用語|說法|講法|念法|發音|寫法|叫做?|稱(為|作)?|什麼|還有|別的|其他|另外|名字|名稱|別名|俗稱|客語|客家話|話|客家人?|客家|新屋人?|漁民|漁夫|用|說|講|唸|念|寫|裡|詞彙?|\b(what|how|calls?|called|names?|words?|terms?|say|other|another|different|locals?|hakka|people|language|fishing|community|fishers?|fisher(men|man|folk))\b/g,
  },
  {
    kind: "before",
    test: /以前|之前|從前|過去|前身|原本|原來|本來|早先|起初|一開始|最初|當年|改建自|還沒|尚未|還是[舊老]|[建造幕館成放修]之?前|\bbefore\b|\bformer|\bprevious|\boriginal|\buse(d)? to\b|\bprior to\b|\bpast\b|\bonce\b|\bold days\b|\b(earlier|initially)\b/,
    words: /以前|之前|從前|過去|前身|原本|原來|本來|早先|起初|一開始|最初|當年|還沒有?|尚未|還是(?=[舊老])|的?時候|成為|變成|展覽?館|博物館|紀念館|文物館|開[幕館放]|整修|前|自|用?來?做什麼用?|做什麼|幹嘛|什麼|用途|地方|場所|建築物?|房子|樣子|誰|[住用]|\b(what|which|who|lived?|before|former(ly)?|previous(ly)?|original(ly)?|past|once|old days|earlier|initially|serve|used?|building|place|house|prior|became|become|becoming|turned into|turning into|made into|converted|conversion|renovat\w*|open(ed|ing)?|museum|public)\b/g,
  },
  {
    kind: "change",
    test: /後來|(志工|宿舍).*怎麼了|\bhappened to the (volunteer|police)|變了?嗎|變成|變為|轉變|改變|轉為|轉型|改成|改為|改建成|演變|\b(become|became|becomes)\b|(turn|convert|chang|transform|shift)(s|ed|ing|e|es)?\b/,
    words: /後來|怎麼了|變成|變為|轉變|改變|變|轉為|轉型|改成|改為|改建成?|演變|怎麼|如何|什麼|方式|\b(what|how|happened|become|became|becomes|turned|turn|converted?|chang\w*|transform\w*|shift\w*|way|care|manag\w*|look(ed)? after|into|over|time)\b/g,
  },
  { kind: "where", test: /坐落|哪個鄉鎮|哪裡|哪兒|哪邊|(在|是)什麼地方|哪(個|一)(縣|市|城市|區|鄉|鎮|村|地方)|在哪|何處|位置|[在是](桃園市?|新屋區?).{0,2}嗎|(桃園市?|新屋區?).{0,2}有.*嗎|^(is|are)\b.*\bin (xinwu|taoyuan)\b|\bwhere\b|\blocat|(which|what) (city|district|county|place|town|part|area)/, words: /坐落[在於]?|設在|位於|(桃園|新屋)?[市區](?=嗎|\s|$)|屬於|位置|地點|台灣|長在|分布|在什麼地方|哪邊|一帶|在?哪(個|一)個?(鄉鎮市?|縣市|城市|縣|市|區|鄉|鎮|村|地方)|在?哪(裡|兒)|在哪|何處|可以|看得?到|找得?到|看|找|去|\b(where|which|what|taiwan|locat\w*|city|district|county|place|town|find|see|go|situated|area|region|part)\b/g },
  {
    kind: "purpose",
    test: /做什麼用|(拿|用)來|用.{1,6}(做什麼|幹嘛)|(捕|抓)魚用|\b(to|for) (catch|catching|fish|fishing)\b|做什麼的?|有什麼用|用途|用處|目的|功能|作用|原理|能做什麼|\bgood for\b|怎麼用|如何使用|(怎麼|如何|什麼).*(捕|抓|運作)|幹(嘛|什麼)|\bwhat\b.*\b(used? for|for|do|does)\b(?! .*mean)|\bpurpose|\bpoint of\b|\btrap(s|ped)?\b|\bfunction\b|\bhow\b.*\b(work|catch|caught|fish|used?)/,
    words: /以前的?人|人們|做什麼用?|(拿|用)來|有什麼用(途|處)?|做得?到?什麼|幹嘛|用途|用處|目的|功能|作用|原理|方法|方式|利用|靠|怎麼用|如何使用|怎麼|如何|什麼|幹嘛|幹|運作|用|做|(捕|抓)(得|到)?魚?|\b(what|how|purpose|point|good for|traps?|trapped|designed|meant|function|works?|catch(es|ing)?|caught|fish(ing)?|with|using)\b/g,
  },
  {
    kind: "same",
    test: /就是.*嗎|一樣|相同|同一[個種]|差別|差異|不同|區別|分別|\bsame\b|\bdifferen(t|ce)\b/,
    words: /一樣|相同|同一[個種]|東西|差別|差異|不同|區別|分別|什麼|\b(what|whats|same|thing|differen(t|ce)|between)\b/g,
  },
  { kind: "about", test: /比喻|隱喻|象徵|\bmetaphor|\bsymbol/, words: /什麼|怎麼|用|\b(what|how|is|uses?)\b/g },
  {
    kind: "about",
    test: /介紹|簡介|概述|\b(overview|info|facts)\b|\b(learn|know) (more )?about\b|說明|解釋|講解|認識|了解|\btell (me|us) (more )?about\b|\b(explain|describe|introduce)\b/,
    words: /介紹|簡介|概述|說明|解釋|講解|認識|簡單|簡短|什麼|\b(overview|info|facts|learn|explain|describe|introduce|briefly|short|what)\b/g,
  },
  {
    kind: "what",
    test: /什麼|(誰是|是誰\s*[?？]?$)|何謂|定義|意思|\bwhat(s|'s)?\b|何物|哪裡的(料理|菜|食物|特產)|\bwho('s| is| are| was| were)\b|\bmean(s|ing)?\b|\bdefin/,
    words: /什麼樣?|東西|意思|地方|哪裡的|誰|何物|何謂|叫做?|定義|是指|指|代表|表示|算|\b(what|whats|who|whos|mean(s|ing)?|refers?|defin\w*|(kind|type|sort) of|place|thing)\b/g,
  },
  { kind: "check", test: /嗎|是不是|有沒有|會不會|是否|^(is|are|was|were|do|does|did|can|has|have)\b/, words: /嗎|是不是|不是|是否|有沒有|會不會|都|只|\b(only|all|live|lives|living|ever)\b/g },
  { kind: "unanswered", test: /誰|什麼|哪|幾|怎|如何|多|\b(who|whose|which|how|what|should|could|would|will|can)\b/, words: /$^/g },
];

const FILLER =
  /請問|請|你好|有人(可以|能|知道)|這種東西|能不能|想問|好奇|麻煩|謝謝|主要|基本上?|大致|能夠|能|曾經|曾|已經|當時|那時候?|如今|其中|相關|有關|應該|算是|起來|所有|該|此|其|之|於|以|而|並|所|得|過|嘛|喔|哦|啦|我|對不對|對嗎|對吧|第一次聽到|聽過|聽說|平常|平時|通常|一般|所以|還是|是不是|有沒有|用?[一幾]句話|(這|那|一|整)(篇|座|道|種|則|口|間|棟|片|段)|所?說的|你們?|您|我們?|想要?|知道|了解|告訴|關於|一下|可以|能不能|幫忙?|給|到底|究竟|其實|現在|目前|今天|早期|當地|在地|這裡|那裡|這個|那個|這些|那些|這|那|它們?|他們?|人家|大約|大概|桃園市?|新屋區?|的|是|在|有|了|呢|啊|呀|吧|嗎|把|被|由|讓|和|與|跟|就|也|又|要|會|成|都|來|所謂|\b(these days|nowadays|right now|at the moment|tell|me|about|describe|explain|introduce|please|can|could|would|you|your|i|we|us|want|to|know|like|more|the|an?|of|in|on|at|for|from|by|as|is|are|was|were|be|been|being|do|does|did|has|have|had|it|its|this|that|these|those|there|here|they|them|their|and|or|so|if|not|all|anyway|well|usually|normally|mainly|main|basically|give|show|curious|wondering|wonder|interested|thanks?|hi|hello|hey|ok|okay|maybe|perhaps|during|such|exactly|really|actually|just|then|now|today|currently|first|early|local|used?|people|some|any|my|our|today's|s|xinwu|taoyuan)\b/g;

export const YES_NO = /嗎|是不是|是否|有沒有|會不會|對不對|吧$|^(is|are|was|were|do|does|did|has|have)(n't)?\b/i;

export const clean = (s: string) => s.toLowerCase().replace(/[’']/g, "'").replace(/can't|cannot/g, "can not").replace(/n't\b/g, " not").replace(/抓魚/g, "捕魚").replace(/啥|甚麼|什么/g, "什麼").replace(/怎樣|怎么|咋/g, "怎麼").replace(/臺/g, "台").replace(/潮水/g, "潮汐").replace(/裏/g, "裡").replace(/蒜[頭瓣味泥]|大蒜/g, "蒜").replace(/鹽巴|食鹽/g, "鹽").replace(/酒精|料理酒/g, "酒").replace(/\bgarlic cloves?\b/g, "garlic").replace(/\balcohol\b/g, "wine").replace(/巡(?![守邏])/g, "巡守").replace(/\s+/g, " ").trim();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const termRe = (term: string) => new RegExp(/[a-z]/.test(term) ? `\\b${escape(term)}(s|es|d|ed|r|rs|ment|ing)?\\b` : escape(term), "g");

/** Stands in for a subject taken out of the question. */
const SUBJECT = "\u0001";

/** What the question still says beyond its subjects and its question words, and the record doesn't mention. */
function unmentioned(rest: string, e: Entity): boolean {
  // "Is it high tide or low tide?" — the record need only mention one of them.
  const choices = rest.replace(SUBJECT, " ").split(/還是|\bor\b/).map((c) => c.replace(FILLER, " ").trim());
  if (choices.length > 1 && choices.every(Boolean)) return choices.every((c) => unmentioned(c, e));

  const left = rest.replace(FILLER, " ");
  const text = clean([...Object.values(e.label), ...Object.values(e.description), ...e.keywords].join(" "));
  const latin = (left.match(/[a-z][a-z-]*/g) ?? []).some((w) => w.length > 1 && !new RegExp(`\\b${escape(w.length > 4 ? w.replace(/(es|s|ed|ing)$/, "") : w)}`).test(text));
  // A single character says little; one from the record's own name says nothing ("is 鹹醢飯 鹹?").
  const own = (e.answers ?? []).flatMap((a) => a.about.map(clean)).reduce((t, term) => t.replaceAll(term, " "), text);
  const cjk = (left.match(/[\u4e00-\u9fff]+/g) ?? []).some((run) => {
    let r = run;
    for (let n = run.length; n > 0; n--) for (let i = 0; i + n <= run.length; i++) if ((n > 1 ? text : own).includes(run.slice(i, i + n))) r = r.replace(run.slice(i, i + n), " ");
    return /[\u4e00-\u9fff]/.test(r);
  });
  return latin || cjk;
}

export interface Reading {
  kind: QuestionKind;
  /** The question's words for the things it asks about. */
  subjects: string[];
  records: Entity[];
  /** A yes/no question whose guess isn't what the record says. */
  guess?: boolean;
}

export function readQuestion(question: string, pool: Entity[]): Reading {
  const q = clean(question).replace(/\b(exactly|actually|really|just|please)\b ?/g, "");
  const bare = (s: string) => clean(s).replace(/[?？。.!！\s]+$/, "");
  // "Ask AI about this record" sends the record's own name.
  const named = pool.filter((e) => Object.values(e.label).some((l) => l && bare(l) === bare(q)));

  // The things asked about; a longer name covers the shorter one inside it (石滬故事館 is not 石滬).
  const terms = [...new Set(pool.flatMap((e) => (e.answers ?? []).flatMap((a) => a.about.map(clean))))].sort((a, b) => b.length - a.length);
  const found = new Set<string>();
  let rest = q;
  for (const term of terms) {
    const without = rest.replace(termRe(term), ` ${SUBJECT} `);
    if (without !== rest) found.add(term);
    rest = without;
  }
  const subjects = [...found];
  if (named.length) return { kind: "about", subjects, records: named };
  if (!found.size) return { kind: "about", subjects, records: [] };

  const answering = (kind: QuestionKind, words: RegExp) =>
    pool.filter((e) => {
      const claims = e.answers ?? [];
      if (!claims.some((a) => (a.kinds.includes(kind) || (kind === "about" && a.kinds.includes("what"))) && a.about.some((t) => found.has(clean(t))))) return false;
      const others = subjects.filter((t) => !claims.some((a) => a.about.some((x) => clean(x) === t)));
      return !unmentioned(rest.replace(words, " "), e) && !others.some((t) => unmentioned(t.replace(words, " "), e));
    });

  const said = bare(q).replace(/^(請問|想問|所以|那麼?|欸|聽說|so|and|hey|hi)[，, ]*/, "").replace(/(?<=[\u4e00-\u9fff])\s+|\s+(?=[\u4e00-\u9fff])/g, "").replace(/[，,](?=對|是嗎)/, "");
  const unanswered = (kind: QuestionKind = "about"): Reading => {
    const guess = YES_NO.test(said) ? xinwuGuesses.find((g) => g.asks.some((a) => a.test(said))) : undefined;
    const records = guess ? pool.filter((e) => e.id === guess.record) : [];
    return records.length ? { kind: guess!.kind, subjects, records, guess: true } : { kind, subjects, records: [] };
  };

  let first: QuestionKind | undefined;
  for (const k of KINDS) {
    if (!k.test.test(q)) continue;
    if (k.kind === "unanswered") return unanswered(first);
    first ??= k.kind;
    const records = answering(k.kind, k.words);
    if (records.length) return { kind: k.kind, subjects, records };
  }
  const records = first ? [] : answering("about", /$^/g);
  return records.length ? { kind: "about", subjects, records } : unanswered(first);
}
