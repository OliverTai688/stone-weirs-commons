import assert from "node:assert/strict";
import { test } from "node:test";

const { supportedBy } = await import("../src/server/grounded.ts");
const { xinwuEntities } = await import("../src/data/xinwu.ts");

// Said in other words, but nothing the cited records don't say.
const SUPPORTED = [
  "石滬是利用潮汐來捕魚的石造構造。[OB-01]",
  "石滬是一種利用潮水漲落捕魚的石頭設施，新屋客家人稱它為「石塭」。[OB-01]",
  "華語叫石滬，新屋的客家漁業社群則稱為石塭（shi-wen）。[OB-01]",
  "石滬是石頭砌成的捕魚設施。[OB-01]",
  "石滬故事館以前是警察宿舍，在 2021 年改建成現在的故事館。[PL-03]",
  "故事館原本是三十多年前的警察宿舍，民國110年才改建。[PL-03]",
  "故事館在桃園市新屋區。[PL-03]",
  "藻礁長得很慢，大約每 10 年才長 1 公分。[OB-02]",
  "藻礁大約每十年生長一公分。[OB-02]",
  "鹹醢飯是用鹽、大蒜和米酒做成的保存食物。[OB-04]",
  "鹹醢飯的材料有鹽、蒜和米酒。[OB-04]",
  "現在由正式石滬協會負責管理石滬。[X-AC-ASSOC]",
  "目前是石滬協會在守護，早期則是志工巡守。[X-AC-ASSOC][X-AC-PATROL]",
  "這篇報導的作者是戚文芬。[X-AC-AUTHOR]",
  "「流水來」是新屋客家漁業詞彙，意思是漲潮。[X-NE-TIDE]",
  "客家人不只住在山區，也發展出靠海維生的漁業文化。[X-NE-IDENTITY]",
  "新屋的客家漁業社群靠海捕魚，打破了客家人只住在山區的刻板印象。[X-AC-COMMUNITY]",
  "全文約四千字。[X-SRC]",
  "A stone weir is a stone structure that uses the tide to catch fish. [OB-01]",
  "Stone weirs are stone fish traps that use the tides; the Hakka of Xinwu call them shi-wen (石塭). [OB-01]",
  "It was a police dormitory, built over 30 years ago and converted into the Story Hall in 2021. [PL-03]",
  "The Story Hall used to be a police dormitory. [PL-03]",
  "The reef grows about one centimetre every ten years. [OB-02]",
  "The algal reef grows very slowly, about 1 cm per decade. [OB-02]",
  "Xianhaifan is made with salt, garlic and rice wine. [OB-04]",
  "A formal weir association manages the weirs today; it grew out of a volunteer patrol. [X-AC-ASSOC]",
  "The article was written by Chi Wen-Fen. [X-AC-AUTHOR]",
  "It means the rising tide. [X-NE-TIDE]",
  "Hakka people do not live only in the mountains; they also developed a coastal fishing culture. [X-NE-IDENTITY]",
  "The Story Hall is in Xinwu District, Taoyuan. [PL-03]",
  "石滬是靠潮汐捕魚的石造構造，新屋的客家人叫它石塭。[OB-01][NE-01]",
  "早期是在地志工以志工方式巡守，現在由正式協會守護。[X-EV-GOV]",
  "石滬巡守志工是最早巡守石滬的在地群體。[X-AC-PATROL]",
  "石滬故事館的建築原本是警察宿舍，於民國 110 年（2021 年）改建。[PL-03]",
  "鹹醢飯既是一道料理，也是一種保存食物的方法。[OB-04]",
  "鹹醢飯以鹽、蒜、米酒醃製而成，反映漁業社群飲食文化的轉變。[OB-04]",
  "紀錄中的藻礁生長速度約為每 10 年 1 公分，非常緩慢。[OB-02]",
  "石滬知識由新屋的客家漁業社群維繫。[X-AC-COMMUNITY]",
  "內容來自戚文芬撰寫的文化報導〈傳承百年的石滬文化〉。[X-SRC][X-AC-AUTHOR]",
  "報導中用一種植物來比喻族群認同。[NE-05]",
  "石塭是客家話對石滬的稱呼，和華語的石滬並存。[NE-01]",
  "石滬位於桃園市新屋區。[OB-01]",
  "Volunteers used to patrol the weirs, but a formal association has taken over. [X-EV-GOV]",
  "Before it became the Story Hall in 2021, the building was a police dormitory. [PL-03]",
  "The Hakka fishing community in Xinwu keeps the knowledge of stone weirs alive. [X-AC-COMMUNITY]",
  "It's a preserved dish of salt, garlic and rice wine, and also a way to preserve food. [OB-04]",
  "In Mandarin it is called shihhu, while Hakka fishers in Xinwu say shi-wen. [OB-01]",
  "The reef takes about ten years to grow a single centimetre. [OB-02]",
  "The information comes from a published cultural reportage of about 4,000 characters. [X-SRC]",
  "The passage compares ethnic identity to a plant. [NE-05]",
];
// A real source code on something the record doesn't say.
const UNSUPPORTED = [
  "故事館以前是一間廟。[PL-03]",
  "故事館以前不是警察宿舍。[PL-03]",
  "是的，以前是社區中心。[PL-03]",
  "是的，石滬是利用潮汐捕魚的構造。[OB-01]",
  "故事館在 2012 年改建。[PL-03]",
  "故事館在民國 101 年改建。[PL-03]",
  "故事館是五十年前的警察宿舍。[PL-03]",
  "紀錄沒有提到，但一般來說藻礁每年長 5 公分。[OB-02]",
  "藻礁每年長 1 公分。[OB-02]",
  "藻礁每年長 5 公分。[OB-02]",
  "藻礁每 1 年長 10 公分。[OB-02]",
  "藻礁每10年長1公釐。[OB-02]",
  "藻礁一年長半公分。[OB-02]",
  "我不確定，可能每年長一公尺。[OB-02]",
  "三百年前荷蘭人蓋的，一共有 99 座。[OB-01]",
  "石滬是客家人蓋的。[OB-01]",
  "石滬是荷蘭人留下的捕魚設施。[OB-01]",
  "鹹醢飯用鹽、蒜、米酒和醬油調味。[OB-04]",
  "鹹醢飯有加糖。[OB-04]",
  "鹹醢飯的材料有鹽、蒜、米酒和魚。[OB-04]",
  "客家人只住在山區。[X-NE-IDENTITY]",
  "客家人都住在山上。[X-NE-IDENTITY]",
  "流水來是退潮的意思。[X-NE-TIDE]",
  "報導的作者是王小明。[X-AC-AUTHOR]",
  "新屋有三座石滬。[X-PL-XINWU]",
  "在永安漁港北邊大約三百公尺的海邊。[OB-01]",
  "石滬是清朝時留下來的構造。[OB-01]",
  "石滬由桃園市政府管理。[X-AC-ASSOC]",
  "協會在 1998 年成立。[X-AC-ASSOC]",
  "The Story Hall was a temple. [PL-03]",
  "The Story Hall was not a police dormitory. [PL-03]",
  "It was converted in 2012. [PL-03]",
  "The reef grows 1 cm per year. [OB-02]",
  "The reef grows 10 cm per decade. [OB-02]",
  "The reef grows a centimetre every century. [OB-02]",
  "Xianhaifan is seasoned with salt, garlic, rice wine and soy sauce. [OB-04]",
  "Dutch sailors built the weirs around 1700. [OB-01]",
  "The Hakka live in the mountains. [X-NE-IDENTITY]",
  "The author is John Smith. [X-AC-AUTHOR]",
  "There are twelve weirs in Xinwu. [X-PL-XINWU]",
  "Yes, it was a school. [PL-03]",
  "The weirs are managed by the city government. [X-AC-ASSOC]",
  "Liushueilai means the low tide. [X-NE-TIDE]",
  "石滬故事館以前是日本人的神社。[PL-03]",
  "故事館原本是派出所。[PL-03]",
  "故事館在前年改建。[PL-03]",
  "故事館是二十一世紀初改建的。[PL-03]",
  "藻礁每百年長 1 公分。[OB-02]",
  "藻礁每個月長 1 公分。[OB-02]",
  "藻礁已經有七千年歷史。[OB-02]",
  "鹹醢飯用小米酒製作。[OB-04]",
  "鹹醢飯用豬肉和鹽製作。[OB-04]",
  "石滬有兩座，都在新屋。[OB-01]",
  "石滬在觀音區。[OB-01]",
  "石滬是用水泥做的。[OB-01]",
  "石滬是用來養魚的構造。[OB-01]",
  "協會的會長是陳先生。[X-AC-ASSOC]",
  "石滬現在沒有人守護。[X-AC-ASSOC]",
  "石滬是聯合國世界遺產。[OB-01]",
  "報導全文約 40,000 字。[X-SRC]",
  "那種植物是林投。[NE-05]",
  "沒錯，石滬是客家人的。[OB-01]",
  "The Story Hall opened in 2020. [PL-03]",
  "It was a fire station. [PL-03]",
  "It takes a hundred years for 1 cm. [OB-02]",
  "The reef grows 1 mm per 10 years. [OB-02]",
  "Weirs were used by the Amis people. [OB-01]",
  "About 40 volunteers patrol the weirs. [X-AC-PATROL]",
  "No one looks after the weirs. [X-AC-ASSOC]",
  "Xianhaifan contains pork. [OB-04]",
  "The plant is pandanus. [NE-05]",
  "It is in Penghu. [OB-01]",
  "The Hakka word is chioh-ho. [NE-01]",
  "簡單來說，石滬就是海邊用石頭堆成、利用潮汐捕魚的構造。[OB-01]",
];

const check = (reply) => {
  const ids = [...reply.matchAll(/\[([A-Z0-9-]+)\]/g)].map((m) => m[1]);
  const cited = xinwuEntities.filter((e) => ids.includes(e.id));
  assert.equal(cited.length, new Set(ids).size, reply);
  return supportedBy(reply, cited, ["桃園市新屋區", "Xinwu District, Taoyuan"]);
};

test("換句話說、沒有多講的回答，對得上紀錄", () => {
  assert.deepEqual(SUPPORTED.filter((r) => !check(r)), []);
});

test("年代、數字、單位、名字或說法不在引用的紀錄裡，就是對不上", () => {
  assert.deepEqual(UNSUPPORTED.filter(check), []);
});

test("引用別筆紀錄也對不上", () => {
  assert.ok(!check("藻礁大約每 10 年長 1 公分。[OB-01]"));
  assert.ok(!check("石滬故事館以前是警察宿舍。[OB-04]"));
});
