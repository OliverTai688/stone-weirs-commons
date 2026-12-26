import type { QuestionKind } from "@/lib/types";

/**
 * Yes/no questions that guess at something a record states ("Was the Story Hall a community centre?").
 * The guess isn't in the record, but what it guesses at is, so the reply is what the record says.
 *
 * Each pattern takes in the whole question, and the guess has to be of the same sort as the fact: a building for what
 * the Story Hall was, a food for what goes into xianhaifan. "Is the Story Hall haunted?" guesses at nothing on record.
 * Patterns are matched against the question in lower case without closing punctuation (server/answerable.ts).
 */
const EITHER = "(?:是不是|不是|是|就是)?";
const END = "(?:嗎|吧|對嗎|對吧|對不對|是嗎)?";
const the = "(?:the |an? )?";

const HALL = "(?:石滬)?故事館(?:這[棟間]|的(?:房子|建築))?";
const HALL_EN = `${the}(?:stone weir )?story (?:hall|house)(?: building)?`;
const WEIRS = "(?:新屋的?)?(?:石滬|石塭)";
const WEIRS_EN = `${the}(?:stone |fish )?weirs?(?: in xinwu| here)?`;

const BUILDING = "[\\u4e00-\\u9fff]{0,4}(?:中心|辦公室|辦公廳|警察局|派出所|分局|消防隊|消防局|郵局|學校|小學|國小|教室|幼兒園|托兒所|醫院|診所|衛生所|倉庫|工廠|民宅|住宅|住家|民房|古厝|廟|寺|教堂|教會|商店|雜貨店|店面|餐廳|旅館|民宿|市場|銀行|圖書館|博物館|公所|漁會|農會|軍營|營區|碉堡|監獄|車站|宿舍)";
const BUILDING_EN = "(?:[a-z]+ ){0,2}(?:cent(?:er|re)|office|school|station|museum|church|temple|hospital|clinic|factory|shop|store|restaurant|warehouse|library|prison|jail|hotel|hostel|market|bank|barracks|residence|dormitory|hall|home|house)";
const TIME = "(?:清朝|清代|日治時[期代]|日據時[期代]|日本時代|荷蘭時[期代]|戰後|去年|今年|前年|最近|[一二三四五六七八九十幾百\\d]+年前)";
const TOWN = "[\\u4e00-\\u9fff]{0,2}(?:台北|新北|基隆|新竹|苗栗|台中|彰化|南投|雲林|嘉義|台南|高雄|屏東|宜蘭|花蓮|台東|澎湖|金門|馬祖|綠島|蘭嶼|中壢|楊梅|觀音|大園|日本|韓國|菲律賓|沖繩)[市縣區鄉鎮島]?";
const TOWN_EN = "(?:taipei|new taipei|keelung|hsinchu|miaoli|taichung|changhua|nantou|yunlin|chiayi|tainan|kaohsiung|pingtung|yilan|hualien|taitung|penghu|kinmen|matsu|zhongli|guanyin|japan|korea|okinawa|the philippines)(?: city| county)?";
const FOOD = "(?:醬油膏?|糖|砂糖|冰糖|辣椒|[豬雞牛羊鴨魚絞]?肉|肉燥|雞?蛋|魚|蝦[米仁]?|薑|洋?蔥|油蔥酥?|[麻香豬]?油|醋|胡椒粉?|味精|豆腐|[黃紅黑]豆|花生|青?菜|蔬菜|酸菜|香菇|麵粉|牛?奶|起司|九層塔|香菜|芝麻|海鮮|蛤蜊|海苔|海帶|蘿蔔|蠔油|味噌|高湯|咖哩|水果|魚露|蝦醬)";
const FOOD_EN = "(?:soy(?: sauce)?|sugar|chil+i(?:es|s)?(?: peppers?)?|(?:black )?pepper|meat|pork|chicken|beef|eggs?|fish(?: sauce)?|shrimps?|prawns?|shrimp paste|ginger|(?:spring )?onions?|scallions?|(?:sesame )?oil|sesame|vinegar|msg|tofu|peanuts?|nuts|vegetables?|mushrooms?|flour|milk|cheese|butter|seafood|miso|honey|curry)";
const STUFF = "(?:木頭|木材|木板|竹子|竹|水泥|混凝土|鋼筋|鋼鐵|鐵|金屬|磚頭|磚塊|磚|塑膠|漁網|網子|繩子|泥土|土|沙子|沙|沙包|貝殼|珊瑚|玻璃)";
const STUFF_EN = "(?:wood|wooden|timber|bamboo|cement|concrete|steel|iron|metal|bricks?|plastic|nets?|rope|clay|mud|sand|shells?|coral|glass)";
const THING = "(?:[漁魚]網|網子|[漁]?船|魚|房子|地名|[漁]?港口?|漁港|[海]?堤防?|防波堤|燈塔|石頭|料理|食物|植物|動物|水庫|魚塭|養殖場|橋|廟|池塘)";
const THING_EN = "(?:(?:fishing )?nets?|boats?|ships?|fish|houses?|harbou?rs?|ports?|dams?|breakwaters?|seawalls?|lighthouses?|dish(?:es)?|foods?|plants?|animals?|bridges?|ponds?|fish farms?|temples?)";
const USE = "(?:養魚|養殖|擋海?浪|防浪|消波|防洪|擋水|擋風|曬鹽|防海盜|停船|灌溉|蓄水|保護海岸|裝飾|祭拜)";
const USE_EN = "(?:farm(?:ing)? fish|fish farming|(?:stop|block|break)(?:ping|ing)? (?:the )?waves|(?:prevent|stop)(?:ing|ping)? floods|flood control|(?:make|making) salt|decoration|(?:protect|protecting) the coast|(?:store|storing) water|irrigation)";
const ORG = "(?:中央|地方|桃園|新屋|市|縣|區|鄉)?(?:政府|公所|文化局|文化部|農業部|農委會|林務局|漁業署|海巡署?|國家|軍隊|警察|漁會|農會|學校|大學|廟方|村長|里長|居民|村民|漁民|民眾|私人|財團|公司|企業|故事館)";
const ORG_EN = "(?:(?:city|local|central|county) )?(?:government|council|city|police|army|military|coast guard|university|schools?|fishermen|fishers|residents|villagers|state|company|museum)";
const MANAGE = "(?:管理|管|維護|守護|照顧|顧|保護|負責|巡守)";
const MANAGE_EN = "(?:manag(?:e|es|ed|ing)|maintain(?:s|ed|ing)?|runs?|running|look(?:s|ed|ing)? after|tak(?:e|es|en|ing) care of|protect(?:s|ed|ing)?|patrol(?:s|led|ling)?|in charge of)";
const SEA = "(?:退潮|乾潮|低潮|平潮|滿潮|下雨|雨水|河水|溪水|流水|海水|海流|洋流|海浪|大浪|颱風|風|魚群?|抓魚|漁船|船|食物|地名|歌)";
const SEA_EN = "(?:(?:low|ebb|falling|outgoing|neap) tides?|waves?|rain|floods?|rivers?|streams?|currents?|(?:running|flowing) water|storms?|typhoons?|wind|fish|boats?)";

const whole = (...patterns: string[]) => patterns.map((p) => new RegExp(`^(?:${p})$`));

export const xinwuGuesses: { record: string; kind: QuestionKind; asks: RegExp[] }[] = [
  {
    record: "PL-03",
    kind: "before",
    asks: whole(
      `${HALL}${EITHER}(?:以前|之前|從前|過去|原本|原來|本來|早期|早先|當年|的?前身)${EITHER}(?:曾經?)?(?:當過?|做過?|作為|用來當)?一?[間座棟個所]?${BUILDING}${END}`,
      `(?:以前|之前|從前|過去|原本|原來|本來|早期)${HALL}${EITHER}一?[間座棟個所]?${BUILDING}${END}`,
      `${HALL}${EITHER}[由從用]?一?[間座棟個所]?舊?${BUILDING}(?:改建|改裝|改|變|轉)(?:而成|成|過?來)?的?${END}`,
      `(?:was|were|did)(?: not)? ${HALL_EN} (?:(?:once|formerly|originally|previously|used to be|use to be|used as|ever|first) )*${the}${BUILDING_EN}(?: (?:before|in the past|once|originally|previously|at first|at one time))?`,
      `(?:is|was)(?: not)? ${HALL_EN} (?:converted|rebuilt|made|transformed|turned) (?:from|out of) ${the}${BUILDING_EN}`,
    ),
  },
  { record: "PL-03", kind: "when", asks: whole(`${HALL}${EITHER}在?${TIME}(?:才|就)?(?:改建|成立|開幕|開館|蓋|建|開)好?的?${END}`) },
  { record: "PL-03", kind: "where", asks: whole(`${HALL}${EITHER}(?:位於|位在|蓋在|設在|在)${TOWN}${END}`, `is(?: not)? ${HALL_EN} (?:located |situated )?in ${TOWN_EN}`) },
  { record: "OB-02", kind: "where", asks: whole(`(?:這裡的)?藻礁${EITHER}(?:位於|位在|長在|在)${TOWN}${END}`, `is(?: not)? ${the}(?:algal )?reef (?:located )?in ${TOWN_EN}`) },
  { record: "OB-01", kind: "where", asks: whole(`${WEIRS}${EITHER}(?:位於|位在|蓋在|在)${TOWN}${END}`, `(?:is|are)(?: not)? ${WEIRS_EN} (?:located )?in ${TOWN_EN}`) },
  {
    record: "OB-02",
    kind: "speed",
    asks: whole(`藻礁(?:[每一十\\d]+年)?(?:大概|大約|可以|會)*(?:長|生長|成長)(?:得|了)?[一二三四五六七八九十百幾半\\d.]+ ?(?:公分|公釐|公尺|毫米|釐米|厘米|米|cm|mm)(?:高|長)?${END}`, `(?:does|do) ${the}(?:algal )?reefs? grow (?:by )?(?:about )?[a-z\\d.]+ ?(?:cm|mm|m|centimet(?:er|re)s?|millimet(?:er|re)s?|met(?:er|re)s?|inch(?:es)?|feet) (?:a|per|every|each|in) .{1,16}`),
  },
  {
    record: "OB-04",
    kind: "inside",
    asks: whole(
      `(?:做|煮)?鹹醢飯(?:裡面?|裡頭)?(?:是不是|會不會|需要|需不需要|會|要不要|要)?(?:有沒有|有)?(?:放|加|用|含|摻)?(?:到|了|有)?(?:一點|一些)?${FOOD}${END}`,
      `鹹醢飯${EITHER}用${FOOD}(?:做|煮|醃|調味|製作)?(?:出來)?的?${END}`,
      `${FOOD}${EITHER}鹹醢飯的(?:材料|食材|成分|配料)(?:之一)?${END}`,
      `(?:does|do)(?: not)? xianhaifan (?:contain|have|include|use|need)(?: any)? ${FOOD_EN}(?: in it| inside)?`,
      `(?:is|are)(?: not)? there (?:any )?${FOOD_EN} in xianhaifan`,
      `is(?: not)? xianhaifan (?:made|seasoned|cooked|prepared|flavou?red) (?:with|from|of|using) ${FOOD_EN}`,
      `(?:is|are)(?: not)? ${FOOD_EN} (?:used in|put in|in|added to|(?:an? |one of the )?ingredients? (?:in|of)) xianhaifan`,
      `do (?:you|they|people|i) (?:put|add|use|need)(?: any)? ${FOOD_EN} (?:in|to|for|into) xianhaifan`,
    ),
  },
  {
    record: "OB-01",
    kind: "material",
    asks: whole(`${WEIRS}${EITHER}[用由拿]?${STUFF}(?:來)?(?:做|蓋|造|砌|搭|堆|製|建|組|編)(?:成|起來|出來)?的?${END}`, `(?:is|are|was|were)(?: not)? ${WEIRS_EN} (?:(?:made|built|constructed) (?:up )?(?:of|from|out of|with|using) )?${STUFF_EN}`),
  },
  { record: "OB-01", kind: "what", asks: whole(`${WEIRS}${EITHER}一?[種個座道條艘]?${THING}(?:的一種)?${END}`, `(?:is|are)(?: not)? ${WEIRS_EN} ${the}(?:(?:kind|type|sort|name) of )?${the}${THING_EN}`) },
  { record: "OB-01", kind: "purpose", asks: whole(`${WEIRS}${EITHER}(?:用來|拿來|為了)${USE}用?的?${END}`, `(?:is|are|was|were)(?: not)? ${WEIRS_EN} (?:used |built |made |meant )?(?:to|for) ${USE_EN}`) },
  { record: "NE-01", kind: "name", asks: whole(`(?:新屋的?)?客家人${EITHER}把石滬(?:叫做?|稱為|稱作)(?!.*[什麼誰哪怎])[\\u4e00-\\u9fff]{1,5}${END}`, `石滬的?(?:客家話|客語)(?:叫做?|說法是)(?!.*[什麼誰哪怎])[\\u4e00-\\u9fff]{1,5}${END}`) },
  {
    record: "X-AC-ASSOC",
    kind: "keeper",
    asks: whole(
      `${WEIRS}(?:現在|目前)?${EITHER}[由歸有]?${ORG}(?:在|來|所|負責)*${MANAGE}的?${END}`,
      `${EITHER}${ORG}(?:現在|目前)?(?:有在|有|在|會|負責)*${MANAGE}${WEIRS}(?:的)?${END}`,
      `(?:does|do|is|are)(?: not)? ${the}${ORG_EN} (?:still )?${MANAGE_EN} ${WEIRS_EN}`,
      `(?:is|are)(?: not)? ${WEIRS_EN} ${MANAGE_EN} by ${the}${ORG_EN}`,
    ),
  },
  { record: "X-NE-TIDE", kind: "what", asks: whole(`流水來(?:的意思)?${EITHER}[指說]?一?[種首條]?${SEA}(?:來了?)?(?:的意思)?${END}`, `(?:does|is)(?: not)? liushueilai (?:mean(?:s|ing)? |refer to )?${the}(?:word for |term for )?${the}${SEA_EN}`) },
  { record: "X-AC-AUTHOR", kind: "author", asks: whole(`(?:這|那)?[篇則]?(?:報導|文章)${EITHER}由?(?!.*[誰什麼哪用以年月近剛什文])[\\u4e00-\\u9fff]{2,4}(?:寫|撰寫)的?${END}`, `(?:is|was)(?: not)? ${the}(?:source )?(?:article|report|reportage) written by (?!hand|who)[a-z .-]{2,40}`) },
];
