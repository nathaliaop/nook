import type { StudyItemPtOverlay } from "../types";

/**
 * Direct JP -> PT-BR study item overlays covering:
 * - All 251 Basic Kanji Book Vol. 1 kanji items (bkb-1 .. bkb-22)
 * - All 217 Minna no Nihongo I contextual items (mnn-1 .. mnn-25: listen, reading, speak, nuance, cloze, transform, produce)
 */
export const PT_MNN_1_AND_KANJI_OVERLAYS: Record<string, StudyItemPtOverlay> = {
  // =========================================================================
  // BKB KANJI (251 items: bkb-1 .. bkb-22)
  // =========================================================================

  // bkb-1
  "bkb-1-kanji-日": { promptMeaning: "Japão (sol, dia)", askHint: "Kanji-alvo: 日 em 日本 (4 traços)." },
  "bkb-1-kanji-月": { promptMeaning: "lua, mês", askHint: "Kanji-alvo: 月 em 月 (4 traços)." },
  "bkb-1-kanji-木": { promptMeaning: "árvore", askHint: "Kanji-alvo: 木 em 木 (4 traços)." },
  "bkb-1-kanji-山": { promptMeaning: "montanha", askHint: "Kanji-alvo: 山 em 山 (3 traços)." },
  "bkb-1-kanji-川": { promptMeaning: "rio", askHint: "Kanji-alvo: 川 em 川 (3 traços)." },
  "bkb-1-kanji-田": { promptMeaning: "arrozal, campo de arroz", askHint: "Kanji-alvo: 田 em 田んぼ (5 traços)." },
  "bkb-1-kanji-人": { promptMeaning: "pessoa, ser humano", askHint: "Kanji-alvo: 人 em 人 (2 traços)." },
  "bkb-1-kanji-口": { promptMeaning: "boca", askHint: "Kanji-alvo: 口 em 口 (3 traços)." },
  "bkb-1-kanji-車": { promptMeaning: "carro", askHint: "Kanji-alvo: 車 em 車 (7 traços)." },
  "bkb-1-kanji-門": { promptMeaning: "portão", askHint: "Kanji-alvo: 門 em 門 (8 traços)." },

  // bkb-2
  "bkb-2-kanji-火": { promptMeaning: "fogo", askHint: "Kanji-alvo: 火 em 火 (4 traços)." },
  "bkb-2-kanji-水": { promptMeaning: "água", askHint: "Kanji-alvo: 水 em 水 (4 traços)." },
  "bkb-2-kanji-金": { promptMeaning: "dinheiro (ouro, metal)", askHint: "Kanji-alvo: 金 em お金 (8 traços)." },
  "bkb-2-kanji-土": { promptMeaning: "terra, solo, chão", askHint: "Kanji-alvo: 土 em 土 (3 traços)." },
  "bkb-2-kanji-子": { promptMeaning: "criança", askHint: "Kanji-alvo: 子 em 子ども (3 traços)." },
  "bkb-2-kanji-女": { promptMeaning: "mulher (feminino)", askHint: "Kanji-alvo: 女 em 女 (3 traços)." },
  "bkb-2-kanji-学": { promptMeaning: "estudante (estudo)", askHint: "Kanji-alvo: 学 em 学生 (8 traços)." },
  "bkb-2-kanji-生": { promptMeaning: "viver (vida, nascimento)", askHint: "Kanji-alvo: 生 em 生きる (5 traços)." },
  "bkb-2-kanji-先": { promptMeaning: "professor(a) (anterior, adiante)", askHint: "Kanji-alvo: 先 em 先生 (6 traços)." },
  "bkb-2-kanji-私": { promptMeaning: "eu (privado, pessoal)", askHint: "Kanji-alvo: 私 em 私 (7 traços)." },

  // bkb-3
  "bkb-3-kanji-一": { promptMeaning: "um (objeto)", askHint: "Kanji-alvo: 一 em 一つ (1 traço)." },
  "bkb-3-kanji-二": { promptMeaning: "dois (objetos)", askHint: "Kanji-alvo: 二 em 二つ (2 traços)." },
  "bkb-3-kanji-三": { promptMeaning: "três (objetos)", askHint: "Kanji-alvo: 三 em 三つ (3 traços)." },
  "bkb-3-kanji-四": { promptMeaning: "quatro (objetos)", askHint: "Kanji-alvo: 四 em 四つ (5 traços)." },
  "bkb-3-kanji-五": { promptMeaning: "cinco (objetos)", askHint: "Kanji-alvo: 五 em 五つ (4 traços)." },
  "bkb-3-kanji-六": { promptMeaning: "seis (objetos)", askHint: "Kanji-alvo: 六 em 六つ (4 traços)." },
  "bkb-3-kanji-七": { promptMeaning: "sete (objetos)", askHint: "Kanji-alvo: 七 em 七つ (2 traços)." },
  "bkb-3-kanji-八": { promptMeaning: "oito (objetos)", askHint: "Kanji-alvo: 八 em 八つ (2 traços)." },
  "bkb-3-kanji-九": { promptMeaning: "nove (objetos)", askHint: "Kanji-alvo: 九 em 九つ (2 traços)." },
  "bkb-3-kanji-十": { promptMeaning: "dez (objetos)", askHint: "Kanji-alvo: 十 em 十 (2 traços)." },
  "bkb-3-kanji-百": { promptMeaning: "100 ienes (cem)", askHint: "Kanji-alvo: 百 em 百円 (6 traços)." },
  "bkb-3-kanji-千": { promptMeaning: "mil ienes (mil)", askHint: "Kanji-alvo: 千 em 千円 (3 traços)." },
  "bkb-3-kanji-万": { promptMeaning: "dez mil ienes", askHint: "Kanji-alvo: 万 em 一万円 (3 traços)." },
  "bkb-3-kanji-円": { promptMeaning: "iene, círculo", askHint: "Kanji-alvo: 円 em 円 (4 traços)." },
  "bkb-3-kanji-年": { promptMeaning: "este ano (ano, idade)", askHint: "Kanji-alvo: 年 em 今年 (6 traços)." },

  // bkb-4
  "bkb-4-kanji-上": { promptMeaning: "em cima, acima", askHint: "Kanji-alvo: 上 em 上 (3 traços)." },
  "bkb-4-kanji-下": { promptMeaning: "embaixo, abaixo", askHint: "Kanji-alvo: 下 em 下 (3 traços)." },
  "bkb-4-kanji-中": { promptMeaning: "dentro, meio", askHint: "Kanji-alvo: 中 em 中 (4 traços)." },
  "bkb-4-kanji-大": { promptMeaning: "grande", askHint: "Kanji-alvo: 大 em 大きい (3 traços)." },
  "bkb-4-kanji-小": { promptMeaning: "pequeno", askHint: "Kanji-alvo: 小 em 小さい (3 traços)." },
  "bkb-4-kanji-本": { promptMeaning: "livro (raiz, origem)", askHint: "Kanji-alvo: 本 em 本 (5 traços)." },
  "bkb-4-kanji-半": { promptMeaning: "metade", askHint: "Kanji-alvo: 半 em 半分 (5 traços)." },
  "bkb-4-kanji-分": { promptMeaning: "entender, compreender (divisão, minuto)", askHint: "Kanji-alvo: 分 em 分かる (4 traços)." },
  "bkb-4-kanji-力": { promptMeaning: "força, poder", askHint: "Kanji-alvo: 力 em 力 (2 traços)." },
  "bkb-4-kanji-何": { promptMeaning: "o quê, qual", askHint: "Kanji-alvo: 何 em 何 (7 traços)." },

  // bkb-5
  "bkb-5-kanji-明": { promptMeaning: "claro, luminoso, alegre", askHint: "Kanji-alvo: 明 em 明るい (8 traços)." },
  "bkb-5-kanji-休": { promptMeaning: "descansar, faltar", askHint: "Kanji-alvo: 休 em 休む (6 traços)." },
  "bkb-5-kanji-体": { promptMeaning: "corpo", askHint: "Kanji-alvo: 体 em 体 (7 traços)." },
  "bkb-5-kanji-好": { promptMeaning: "favorito, de que se gosta", askHint: "Kanji-alvo: 好 em 好きな (6 traços)." },
  "bkb-5-kanji-男": { promptMeaning: "homem", askHint: "Kanji-alvo: 男 em 男 (7 traços)." },
  "bkb-5-kanji-林": { promptMeaning: "bosque, mata", askHint: "Kanji-alvo: 林 em 林 (8 traços)." },
  "bkb-5-kanji-森": { promptMeaning: "floresta", askHint: "Kanji-alvo: 森 em 森 (12 traços)." },
  "bkb-5-kanji-間": { promptMeaning: "entre, intervalo", askHint: "Kanji-alvo: 間 em 間 (12 traços)." },
  "bkb-5-kanji-畑": { promptMeaning: "roça, campo cultivado", askHint: "Kanji-alvo: 畑 em 畑 (9 traços)." },
  "bkb-5-kanji-岩": { promptMeaning: "rocha, rochedo", askHint: "Kanji-alvo: 岩 em 岩 (8 traços)." },

  // bkb-6
  "bkb-6-kanji-目": { promptMeaning: "olho", askHint: "Kanji-alvo: 目 em 目 (5 traços)." },
  "bkb-6-kanji-耳": { promptMeaning: "orelha, ouvido", askHint: "Kanji-alvo: 耳 em 耳 (6 traços)." },
  "bkb-6-kanji-手": { promptMeaning: "mão", askHint: "Kanji-alvo: 手 em 手 (4 traços)." },
  "bkb-6-kanji-足": { promptMeaning: "perna, pé", askHint: "Kanji-alvo: 足 em 足 (7 traços)." },
  "bkb-6-kanji-雨": { promptMeaning: "chuva", askHint: "Kanji-alvo: 雨 em 雨 (8 traços)." },
  "bkb-6-kanji-竹": { promptMeaning: "bambu", askHint: "Kanji-alvo: 竹 em 竹 (6 traços)." },
  "bkb-6-kanji-米": { promptMeaning: "arroz (cru)", askHint: "Kanji-alvo: 米 em 米 (6 traços)." },
  "bkb-6-kanji-貝": { promptMeaning: "marisco, concha", askHint: "Kanji-alvo: 貝 em 貝 (7 traços)." },
  "bkb-6-kanji-石": { promptMeaning: "pedra", askHint: "Kanji-alvo: 石 em 石 (5 traços)." },
  "bkb-6-kanji-糸": { promptMeaning: "fio, linha", askHint: "Kanji-alvo: 糸 em 糸 (6 traços)." },

  // bkb-7
  "bkb-7-kanji-花": { promptMeaning: "flor", askHint: "Kanji-alvo: 花 em 花 (7 traços)." },
  "bkb-7-kanji-茶": { promptMeaning: "chá", askHint: "Kanji-alvo: 茶 em お茶 (9 traços)." },
  "bkb-7-kanji-肉": { promptMeaning: "carne", askHint: "Kanji-alvo: 肉 em 肉 (6 traços)." },
  "bkb-7-kanji-文": { promptMeaning: "frase, texto", askHint: "Kanji-alvo: 文 em 文 (4 traços)." },
  "bkb-7-kanji-字": { promptMeaning: "letra, caractere", askHint: "Kanji-alvo: 字 em 字 (6 traços)." },
  "bkb-7-kanji-物": { promptMeaning: "coisa, objeto", askHint: "Kanji-alvo: 物 em 物 (8 traços)." },
  "bkb-7-kanji-牛": { promptMeaning: "vaca, boi, gado", askHint: "Kanji-alvo: 牛 em 牛 (4 traços)." },
  "bkb-7-kanji-馬": { promptMeaning: "cavalo", askHint: "Kanji-alvo: 馬 em 馬 (10 traços)." },
  "bkb-7-kanji-鳥": { promptMeaning: "pássaro, ave", askHint: "Kanji-alvo: 鳥 em 鳥 (11 traços)." },
  "bkb-7-kanji-魚": { promptMeaning: "peixe", askHint: "Kanji-alvo: 魚 em 魚 (11 traços)." },

  // bkb-8
  "bkb-8-kanji-新": { promptMeaning: "novo", askHint: "Kanji-alvo: 新 em 新しい (13 traços)." },
  "bkb-8-kanji-古": { promptMeaning: "antigo, velho", askHint: "Kanji-alvo: 古 em 古い (5 traços)." },
  "bkb-8-kanji-長": { promptMeaning: "longo, comprido", askHint: "Kanji-alvo: 長 em 長い (8 traços)." },
  "bkb-8-kanji-短": { promptMeaning: "curto", askHint: "Kanji-alvo: 短 em 短い (12 traços)." },
  "bkb-8-kanji-高": { promptMeaning: "alto, caro", askHint: "Kanji-alvo: 高 em 高い (10 traços)." },
  "bkb-8-kanji-安": { promptMeaning: "barato", askHint: "Kanji-alvo: 安 em 安い (6 traços)." },
  "bkb-8-kanji-低": { promptMeaning: "baixo", askHint: "Kanji-alvo: 低 em 低い (7 traços)." },
  "bkb-8-kanji-暗": { promptMeaning: "escuro", askHint: "Kanji-alvo: 暗 em 暗い (13 traços)." },
  "bkb-8-kanji-多": { promptMeaning: "muitos, abundante", askHint: "Kanji-alvo: 多 em 多い (6 traços)." },
  "bkb-8-kanji-少": { promptMeaning: "poucos, escasso", askHint: "Kanji-alvo: 少 em 少ない (4 traços)." },

  // bkb-9
  "bkb-9-kanji-行": { promptMeaning: "ir", askHint: "Kanji-alvo: 行 em 行く (6 traços)." },
  "bkb-9-kanji-来": { promptMeaning: "vir", askHint: "Kanji-alvo: 来 em 来る (7 traços)." },
  "bkb-9-kanji-帰": { promptMeaning: "voltar (para casa / origem)", askHint: "Kanji-alvo: 帰 em 帰る (10 traços)." },
  "bkb-9-kanji-食": { promptMeaning: "comer", askHint: "Kanji-alvo: 食 em 食べる (9 traços)." },
  "bkb-9-kanji-飲": { promptMeaning: "beber", askHint: "Kanji-alvo: 飲 em 飲む (12 traços)." },
  "bkb-9-kanji-見": { promptMeaning: "ver, olhar, assistir", askHint: "Kanji-alvo: 見 em 見る (7 traços)." },
  "bkb-9-kanji-聞": { promptMeaning: "ouvir, escutar, perguntar", askHint: "Kanji-alvo: 聞 em 聞く (14 traços)." },
  "bkb-9-kanji-読": { promptMeaning: "ler", askHint: "Kanji-alvo: 読 em 読む (14 traços)." },
  "bkb-9-kanji-書": { promptMeaning: "escrever", askHint: "Kanji-alvo: 書 em 書く (10 traços)." },
  "bkb-9-kanji-話": { promptMeaning: "falar, conversar", askHint: "Kanji-alvo: 話 em 話す (13 traços)." },
  "bkb-9-kanji-買": { promptMeaning: "comprar", askHint: "Kanji-alvo: 買 em 買う (12 traços)." },
  "bkb-9-kanji-教": { promptMeaning: "ensinar, informar", askHint: "Kanji-alvo: 教 em 教える (11 traços)." },

  // bkb-10
  "bkb-10-kanji-朝": { promptMeaning: "manhã", askHint: "Kanji-alvo: 朝 em 朝 (12 traços)." },
  "bkb-10-kanji-昼": { promptMeaning: "meio-dia, tarde", askHint: "Kanji-alvo: 昼 em 昼 (9 traços)." },
  "bkb-10-kanji-夜": { promptMeaning: "noite", askHint: "Kanji-alvo: 夜 em 夜 (8 traços)." },
  "bkb-10-kanji-晩": { promptMeaning: "noite, noitinha", askHint: "Kanji-alvo: 晩 em 晩 (12 traços)." },
  "bkb-10-kanji-夕": { promptMeaning: "ontem à noite, anoitecer", askHint: "Kanji-alvo: 夕 em 夕べ (3 traços)." },
  "bkb-10-kanji-方": { promptMeaning: "fim de tarde, entardecer", askHint: "Kanji-alvo: 方 em 夕方 (4 traços)." },
  "bkb-10-kanji-午": { promptMeaning: "manhã, antes do meio-dia (a.m.)", askHint: "Kanji-alvo: 午 em 午前 (4 traços)." },
  "bkb-10-kanji-前": { promptMeaning: "antes, frente", askHint: "Kanji-alvo: 前 em 前 (9 traços)." },
  "bkb-10-kanji-後": { promptMeaning: "depois, mais tarde", askHint: "Kanji-alvo: 後 em 後 (9 traços)." },
  "bkb-10-kanji-毎": { promptMeaning: "todos os dias", askHint: "Kanji-alvo: 毎 em 毎日 (6 traços)." },
  "bkb-10-kanji-週": { promptMeaning: "semana que vem", askHint: "Kanji-alvo: 週 em 来週 (11 traços)." },
  "bkb-10-kanji-曜": { promptMeaning: "segunda-feira", askHint: "Kanji-alvo: 曜 em 月曜日 (18 traços)." },

  // bkb-11
  "bkb-11-kanji-作": { promptMeaning: "fazer, fabricar, preparar", askHint: "Kanji-alvo: 作 em 作る (7 traços)." },
  "bkb-11-kanji-泳": { promptMeaning: "nadar", askHint: "Kanji-alvo: 泳 em 泳ぐ (8 traços)." },
  "bkb-11-kanji-油": { promptMeaning: "óleo, azeite", askHint: "Kanji-alvo: 油 em 油 (8 traços)." },
  "bkb-11-kanji-海": { promptMeaning: "mar, oceano", askHint: "Kanji-alvo: 海 em 海 (9 traços)." },
  "bkb-11-kanji-酒": { promptMeaning: "bebida alcoólica, saquê", askHint: "Kanji-alvo: 酒 em 酒 (10 traços)." },
  "bkb-11-kanji-待": { promptMeaning: "esperar", askHint: "Kanji-alvo: 待 em 待つ (9 traços)." },
  "bkb-11-kanji-校": { promptMeaning: "escola", askHint: "Kanji-alvo: 校 em 学校 (10 traços)." },
  "bkb-11-kanji-時": { promptMeaning: "tempo, hora, quando", askHint: "Kanji-alvo: 時 em 時 (10 traços)." },
  "bkb-11-kanji-言": { promptMeaning: "dizer, falar", askHint: "Kanji-alvo: 言 em 言う (7 traços)." },
  "bkb-11-kanji-計": { promptMeaning: "relógio", askHint: "Kanji-alvo: 計 em 時計 (9 traços)." },
  "bkb-11-kanji-語": { promptMeaning: "língua japonesa", askHint: "Kanji-alvo: 語 em 日本語 (14 traços)." },
  "bkb-11-kanji-飯": { promptMeaning: "arroz cozido, refeição", askHint: "Kanji-alvo: 飯 em ご飯 (12 traços)." },

  // bkb-12
  "bkb-12-kanji-宅": { promptMeaning: "casa, residência (de outra pessoa)", askHint: "Kanji-alvo: 宅 em お宅 (6 traços)." },
  "bkb-12-kanji-客": { promptMeaning: "hóspede, visita, cliente", askHint: "Kanji-alvo: 客 em 客 (9 traços)." },
  "bkb-12-kanji-室": { promptMeaning: "sala de aula", askHint: "Kanji-alvo: 室 em 教室 (9 traços)." },
  "bkb-12-kanji-家": { promptMeaning: "casa", askHint: "Kanji-alvo: 家 em 家 (10 traços)." },
  "bkb-12-kanji-英": { promptMeaning: "língua inglesa, inglês", askHint: "Kanji-alvo: 英 em 英語 (8 traços)." },
  "bkb-12-kanji-薬": { promptMeaning: "remédio, medicamento", askHint: "Kanji-alvo: 薬 em 薬 (16 traços)." },
  "bkb-12-kanji-会": { promptMeaning: "encontrar(-se)", askHint: "Kanji-alvo: 会 em 会う (6 traços)." },
  "bkb-12-kanji-今": { promptMeaning: "agora", askHint: "Kanji-alvo: 今 em 今 (4 traços)." },
  "bkb-12-kanji-雪": { promptMeaning: "neve", askHint: "Kanji-alvo: 雪 em 雪 (11 traços)." },
  "bkb-12-kanji-雲": { promptMeaning: "nuvem", askHint: "Kanji-alvo: 雲 em 雲 (12 traços)." },
  "bkb-12-kanji-電": { promptMeaning: "eletricidade, luz elétrica", askHint: "Kanji-alvo: 電 em 電気 (13 traços)." },
  "bkb-12-kanji-売": { promptMeaning: "vender", askHint: "Kanji-alvo: 売 em 売る (7 traços)." },

  // bkb-13
  "bkb-13-kanji-広": { promptMeaning: "amplo, espaçoso, largo", askHint: "Kanji-alvo: 広 em 広い (5 traços)." },
  "bkb-13-kanji-店": { promptMeaning: "loja, estabelecimento", askHint: "Kanji-alvo: 店 em 店 (8 traços)." },
  "bkb-13-kanji-度": { promptMeaning: "uma vez", askHint: "Kanji-alvo: 度 em 一度 (9 traços)." },
  "bkb-13-kanji-病": { promptMeaning: "doença", askHint: "Kanji-alvo: 病 em 病気 (10 traços)." },
  "bkb-13-kanji-疲": { promptMeaning: "cansar-se, ficar cansado", askHint: "Kanji-alvo: 疲 em 疲れる (10 traços)." },
  "bkb-13-kanji-痛": { promptMeaning: "dolorido, que dói", askHint: "Kanji-alvo: 痛 em 痛い (12 traços)." },
  "bkb-13-kanji-屋": { promptMeaning: "livraria", askHint: "Kanji-alvo: 屋 em 本屋 (9 traços)." },
  "bkb-13-kanji-国": { promptMeaning: "país", askHint: "Kanji-alvo: 国 em 国 (8 traços)." },
  "bkb-13-kanji-回": { promptMeaning: "girar, rodar", askHint: "Kanji-alvo: 回 em 回す (6 traços)." },
  "bkb-13-kanji-困": { promptMeaning: "ficar em apuros, ter problemas", askHint: "Kanji-alvo: 困 em 困る (7 traços)." },
  "bkb-13-kanji-開": { promptMeaning: "abrir(-se)", askHint: "Kanji-alvo: 開 em 開く (12 traços)." },
  "bkb-13-kanji-閉": { promptMeaning: "fechar(-se)", askHint: "Kanji-alvo: 閉 em 閉まる (11 traços)." },

  // bkb-14
  "bkb-14-kanji-近": { promptMeaning: "perto, próximo", askHint: "Kanji-alvo: 近 em 近い (7 traços)." },
  "bkb-14-kanji-遠": { promptMeaning: "longe, distante", askHint: "Kanji-alvo: 遠 em 遠い (13 traços)." },
  "bkb-14-kanji-速": { promptMeaning: "rápido, veloz", askHint: "Kanji-alvo: 速 em 速い (10 traços)." },
  "bkb-14-kanji-遅": { promptMeaning: "atrasado, tarde, lento", askHint: "Kanji-alvo: 遅 em 遅い (12 traços)." },
  "bkb-14-kanji-道": { promptMeaning: "caminho, rua, estrada", askHint: "Kanji-alvo: 道 em 道 (12 traços)." },
  "bkb-14-kanji-青": { promptMeaning: "azul", askHint: "Kanji-alvo: 青 em 青い (8 traços)." },
  "bkb-14-kanji-晴": { promptMeaning: "abrir o tempo, ficar ensolarado", askHint: "Kanji-alvo: 晴 em 晴れる (12 traços)." },
  "bkb-14-kanji-静": { promptMeaning: "silencioso, calmo, tranquilo", askHint: "Kanji-alvo: 静 em 静かな (14 traços)." },
  "bkb-14-kanji-寺": { promptMeaning: "templo budista", askHint: "Kanji-alvo: 寺 em 寺 (6 traços)." },
  "bkb-14-kanji-持": { promptMeaning: "segurar, carregar, ter", askHint: "Kanji-alvo: 持 em 持つ (9 traços)." },
  "bkb-14-kanji-荷": { promptMeaning: "bagagem, encomenda", askHint: "Kanji-alvo: 荷 em 荷物 (10 traços)." },
  "bkb-14-kanji-歌": { promptMeaning: "música, canção", askHint: "Kanji-alvo: 歌 em 歌 (14 traços)." },

  // bkb-15
  "bkb-15-kanji-友": { promptMeaning: "amigo(a)", askHint: "Kanji-alvo: 友 em 友だち (4 traços)." },
  "bkb-15-kanji-父": { promptMeaning: "meu pai", askHint: "Kanji-alvo: 父 em 父 (4 traços)." },
  "bkb-15-kanji-母": { promptMeaning: "minha mãe", askHint: "Kanji-alvo: 母 em 母 (5 traços)." },
  "bkb-15-kanji-兄": { promptMeaning: "meu irmão mais velho", askHint: "Kanji-alvo: 兄 em 兄 (5 traços)." },
  "bkb-15-kanji-姉": { promptMeaning: "minha irmã mais velha", askHint: "Kanji-alvo: 姉 em 姉 (8 traços)." },
  "bkb-15-kanji-弟": { promptMeaning: "meu irmão mais novo", askHint: "Kanji-alvo: 弟 em 弟 (7 traços)." },
  "bkb-15-kanji-妹": { promptMeaning: "minha irmã mais nova", askHint: "Kanji-alvo: 妹 em 妹 (8 traços)." },
  "bkb-15-kanji-夫": { promptMeaning: "meu marido", askHint: "Kanji-alvo: 夫 em 夫 (4 traços)." },
  "bkb-15-kanji-妻": { promptMeaning: "minha esposa", askHint: "Kanji-alvo: 妻 em 妻 (8 traços)." },
  "bkb-15-kanji-彼": { promptMeaning: "ele, namorado", askHint: "Kanji-alvo: 彼 em 彼 (8 traços)." },
  "bkb-15-kanji-主": { promptMeaning: "principal", askHint: "Kanji-alvo: 主 em 主な (5 traços)." },
  "bkb-15-kanji-奥": { promptMeaning: "esposa (de outra pessoa), senhora", askHint: "Kanji-alvo: 奥 em 奥さん (12 traços)." },

  // bkb-16
  "bkb-16-kanji-元": { promptMeaning: "saudável, disposto, bem", askHint: "Kanji-alvo: 元 em 元気な (4 traços)." },
  "bkb-16-kanji-気": { promptMeaning: "sentimento, sensação", askHint: "Kanji-alvo: 気 em 気持ち (6 traços)." },
  "bkb-16-kanji-有": { promptMeaning: "famoso", askHint: "Kanji-alvo: 有 em 有名な (6 traços)." },
  "bkb-16-kanji-名": { promptMeaning: "nome", askHint: "Kanji-alvo: 名 em 名前 (6 traços)." },
  "bkb-16-kanji-親": { promptMeaning: "pai ou mãe, pais", askHint: "Kanji-alvo: 親 em 親 (16 traços)." },
  "bkb-16-kanji-切": { promptMeaning: "cortar", askHint: "Kanji-alvo: 切 em 切る (4 traços)." },
  "bkb-16-kanji-便": { promptMeaning: "conveniente, prático", askHint: "Kanji-alvo: 便 em 便利な (9 traços)." },
  "bkb-16-kanji-利": { promptMeaning: "utilizar, usar", askHint: "Kanji-alvo: 利 em 利用する (7 traços)." },
  "bkb-16-kanji-不": { promptMeaning: "inconveniente, pouco prático", askHint: "Kanji-alvo: 不 em 不便な (4 traços)." },
  "bkb-16-kanji-若": { promptMeaning: "jovem", askHint: "Kanji-alvo: 若 em 若い (8 traços)." },
  "bkb-16-kanji-早": { promptMeaning: "cedo, rápido", askHint: "Kanji-alvo: 早 em 早い (6 traços)." },
  "bkb-16-kanji-忙": { promptMeaning: "ocupado", askHint: "Kanji-alvo: 忙 em 忙しい (6 traços)." },

  // bkb-17
  "bkb-17-kanji-出": { promptMeaning: "sair", askHint: "Kanji-alvo: 出 em 出る (5 traços)." },
  "bkb-17-kanji-入": { promptMeaning: "entrar", askHint: "Kanji-alvo: 入 em 入る (2 traços)." },
  "bkb-17-kanji-乗": { promptMeaning: "pegar, embarcar (trem/carro)", askHint: "Kanji-alvo: 乗 em 乗る (9 traços)." },
  "bkb-17-kanji-降": { promptMeaning: "descer (de transporte)", askHint: "Kanji-alvo: 降 em 降りる (10 traços)." },
  "bkb-17-kanji-着": { promptMeaning: "chegar", askHint: "Kanji-alvo: 着 em 着く (12 traços)." },
  "bkb-17-kanji-渡": { promptMeaning: "atravessar (ponte/rua)", askHint: "Kanji-alvo: 渡 em 渡る (12 traços)." },
  "bkb-17-kanji-通": { promptMeaning: "passar por", askHint: "Kanji-alvo: 通 em 通る (10 traços)." },
  "bkb-17-kanji-走": { promptMeaning: "correr", askHint: "Kanji-alvo: 走 em 走る (7 traços)." },
  "bkb-17-kanji-歩": { promptMeaning: "andar, caminhar", askHint: "Kanji-alvo: 歩 em 歩く (8 traços)." },
  "bkb-17-kanji-止": { promptMeaning: "parar (algo)", askHint: "Kanji-alvo: 止 em 止める (4 traços)." },
  "bkb-17-kanji-動": { promptMeaning: "mover-se, funcionar", askHint: "Kanji-alvo: 動 em 動く (11 traços)." },
  "bkb-17-kanji-働": { promptMeaning: "trabalhar", askHint: "Kanji-alvo: 働 em 働く (13 traços)." },

  // bkb-18
  "bkb-18-kanji-右": { promptMeaning: "direita", askHint: "Kanji-alvo: 右 em 右 (5 traços)." },
  "bkb-18-kanji-左": { promptMeaning: "esquerda", askHint: "Kanji-alvo: 左 em 左 (5 traços)." },
  "bkb-18-kanji-東": { promptMeaning: "leste", askHint: "Kanji-alvo: 東 em 東 (8 traços)." },
  "bkb-18-kanji-西": { promptMeaning: "oeste", askHint: "Kanji-alvo: 西 em 西 (6 traços)." },
  "bkb-18-kanji-北": { promptMeaning: "norte", askHint: "Kanji-alvo: 北 em 北 (5 traços)." },
  "bkb-18-kanji-南": { promptMeaning: "sul", askHint: "Kanji-alvo: 南 em 南 (9 traços)." },
  "bkb-18-kanji-外": { promptMeaning: "fora, exterior", askHint: "Kanji-alvo: 外 em 外 (5 traços)." },
  "bkb-18-kanji-内": { promptMeaning: "lado interno, interior", askHint: "Kanji-alvo: 内 em 内側 (4 traços)." },
  "bkb-18-kanji-部": { promptMeaning: "quarto, cômodo / parte, seção", askHint: "Kanji-alvo: 部 em 部分 (11 traços)." },
  "bkb-18-kanji-駅": { promptMeaning: "estação", askHint: "Kanji-alvo: 駅 em 駅 (14 traços)." },
  "bkb-18-kanji-社": { promptMeaning: "empresa", askHint: "Kanji-alvo: 社 em 会社 (7 traços)." },
  "bkb-18-kanji-院": { promptMeaning: "hospital", askHint: "Kanji-alvo: 院 em 病院 (10 traços)." },

  // bkb-19
  "bkb-19-kanji-地": { promptMeaning: "mapa", askHint: "Kanji-alvo: 地 em 地図 (6 traços)." },
  "bkb-19-kanji-鉄": { promptMeaning: "metrô", askHint: "Kanji-alvo: 鉄 em 地下鉄 (13 traços)." },
  "bkb-19-kanji-工": { promptMeaning: "fábrica", askHint: "Kanji-alvo: 工 em 工場 (3 traços)." },
  "bkb-19-kanji-場": { promptMeaning: "lugar, local", askHint: "Kanji-alvo: 場 em 場所 (12 traços)." },
  "bkb-19-kanji-図": { promptMeaning: "mapa", askHint: "Kanji-alvo: 図 em 地図 (7 traços)." },
  "bkb-19-kanji-館": { promptMeaning: "biblioteca", askHint: "Kanji-alvo: 館 em 図書館 (16 traços)." },
  "bkb-19-kanji-公": { promptMeaning: "parque", askHint: "Kanji-alvo: 公 em 公園 (4 traços)." },
  "bkb-19-kanji-園": { promptMeaning: "parque", askHint: "Kanji-alvo: 園 em 公園 (13 traços)." },
  "bkb-19-kanji-住": { promptMeaning: "morar, residir", askHint: "Kanji-alvo: 住 em 住む (7 traços)." },
  "bkb-19-kanji-所": { promptMeaning: "lugar, local", askHint: "Kanji-alvo: 所 em 所 (8 traços)." },
  "bkb-19-kanji-番": { promptMeaning: "número", askHint: "Kanji-alvo: 番 em 番号 (12 traços)." },
  "bkb-19-kanji-号": { promptMeaning: "número", askHint: "Kanji-alvo: 号 em 番号 (5 traços)." },

  // bkb-20
  "bkb-20-kanji-市": { promptMeaning: "cidade, município", askHint: "Kanji-alvo: 市 em 市 (5 traços)." },
  "bkb-20-kanji-町": { promptMeaning: "cidade pequena, bairro", askHint: "Kanji-alvo: 町 em 町 (7 traços)." },
  "bkb-20-kanji-村": { promptMeaning: "vila, vilarejo", askHint: "Kanji-alvo: 村 em 村 (7 traços)." },
  "bkb-20-kanji-区": { promptMeaning: "distrito, bairro administrativo", askHint: "Kanji-alvo: 区 em 区 (4 traços)." },
  "bkb-20-kanji-都": { promptMeaning: "metrópole de Tóquio", askHint: "Kanji-alvo: 都 em 東京都 (11 traços)." },
  "bkb-20-kanji-府": { promptMeaning: "governo", askHint: "Kanji-alvo: 府 em 政府 (8 traços)." },
  "bkb-20-kanji-県": { promptMeaning: "província (prefeitura japonesa)", askHint: "Kanji-alvo: 県 em 県 (9 traços)." },
  "bkb-20-kanji-島": { promptMeaning: "ilha", askHint: "Kanji-alvo: 島 em 島 (10 traços)." },
  "bkb-20-kanji-京": { promptMeaning: "Tóquio", askHint: "Kanji-alvo: 京 em 東京 (8 traços)." },
  "bkb-20-kanji-様": { promptMeaning: "Sr. / Sra. (tratamento respeitoso)", askHint: "Kanji-alvo: 様 em 〜様 (14 traços)." },

  // bkb-21
  "bkb-21-kanji-練": { promptMeaning: "praticar, treinar", askHint: "Kanji-alvo: 練 em 練習する (14 traços)." },
  "bkb-21-kanji-習": { promptMeaning: "aprender (com alguém)", askHint: "Kanji-alvo: 習 em 習う (11 traços)." },
  "bkb-21-kanji-勉": { promptMeaning: "estudar", askHint: "Kanji-alvo: 勉 em 勉強する (10 traços)." },
  "bkb-21-kanji-強": { promptMeaning: "forte", askHint: "Kanji-alvo: 強 em 強い (11 traços)." },
  "bkb-21-kanji-研": { promptMeaning: "pesquisar", askHint: "Kanji-alvo: 研 em 研究する (9 traços)." },
  "bkb-21-kanji-究": { promptMeaning: "pesquisar", askHint: "Kanji-alvo: 究 em 研究する (7 traços)." },
  "bkb-21-kanji-留": { promptMeaning: "estudar no exterior, fazer intercâmbio", askHint: "Kanji-alvo: 留 em 留学する (10 traços)." },
  "bkb-21-kanji-質": { promptMeaning: "fazer uma pergunta", askHint: "Kanji-alvo: 質 em 質問する (15 traços)." },
  "bkb-21-kanji-問": { promptMeaning: "questão, problema", askHint: "Kanji-alvo: 問 em 問題 (11 traços)." },
  "bkb-21-kanji-題": { promptMeaning: "lição de casa", askHint: "Kanji-alvo: 題 em 宿題 (18 traços)." },
  "bkb-21-kanji-答": { promptMeaning: "responder", askHint: "Kanji-alvo: 答 em 答える (12 traços)." },
  "bkb-21-kanji-宿": { promptMeaning: "lição de casa", askHint: "Kanji-alvo: 宿 em 宿題 (11 traços)." },

  // bkb-22
  "bkb-22-kanji-政": { promptMeaning: "política", askHint: "Kanji-alvo: 政 em 政治 (9 traços)." },
  "bkb-22-kanji-治": { promptMeaning: "curar, tratar", askHint: "Kanji-alvo: 治 em 治す (8 traços)." },
  "bkb-22-kanji-経": { promptMeaning: "economia", askHint: "Kanji-alvo: 経 em 経済 (11 traços)." },
  "bkb-22-kanji-済": { promptMeaning: "terminar, resolver-se", askHint: "Kanji-alvo: 済 em 済む (11 traços)." },
  "bkb-22-kanji-歴": { promptMeaning: "história", askHint: "Kanji-alvo: 歴 em 歴史 (14 traços)." },
  "bkb-22-kanji-史": { promptMeaning: "história", askHint: "Kanji-alvo: 史 em 歴史 (5 traços)." },
  "bkb-22-kanji-育": { promptMeaning: "criar, educar, cultivar", askHint: "Kanji-alvo: 育 em 育てる (8 traços)." },
  "bkb-22-kanji-化": { promptMeaning: "cultura", askHint: "Kanji-alvo: 化 em 文化 (4 traços)." },
  "bkb-22-kanji-理": { promptMeaning: "motivo, razão", askHint: "Kanji-alvo: 理 em 理由 (11 traços)." },
  "bkb-22-kanji-科": { promptMeaning: "ciência", askHint: "Kanji-alvo: 科 em 科学 (9 traços)." },
  "bkb-22-kanji-数": { promptMeaning: "número, quantidade", askHint: "Kanji-alvo: 数 em 数 (13 traços)." },
  "bkb-22-kanji-医": { promptMeaning: "médico(a)", askHint: "Kanji-alvo: 医 em 医者 (7 traços)." },

  // =========================================================================
  // MNN L1–L25 READING (28 items)
  // =========================================================================

  "mnn10-reading-room": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Dentro do quarto há uma escrivaninha e uma cadeira. Em cima da escrivaninha há coisas como livros e um dicionário. Do lado de fora da janela há um gato branco.",
    askHint: "Repare em あります para móveis/livros e います para o gato.",
  },
  "mnn16-reading-morning": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Todas as manhãs eu acordo às 7 horas, tomo banho e tomo café da manhã. Depois, vou a pé até a estação, pego o trem e vou para a empresa.",
    askHint: "Encadeamento de ações sequenciais em ordem cronológica usando a forma て.",
  },
  "mnn22-reading-plans": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Esta é a foto da cafeteria aonde fui com um amigo na semana passada. Era tranquila e aproveitei um tempo lendo um livro.",
    askHint: "Observe as duas orações modificadoras: 先週友達と行ったカフェ e 本を読む時間.",
  },
  "mnn01-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "O Sr. Watt é um professor britânico. A Sra. Lee também é professora da Universidade Fuji.",
    askHint: "Note como も substitui は para indicar “também”, e の liga a escola ou nacionalidade ao substantivo.",
  },
  "mnn02-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Este é um livro de japonês. Esse dicionário é do Sr. Tanaka.",
    askHint: "これ funciona sozinho como pronome, enquanto その vem sempre logo antes de um substantivo (その辞書).",
  },
  "mnn03-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "A sala de reuniões fica no terceiro andar. A recepção fica no primeiro andar.",
    askHint: "Atenção às mudanças sonoras do contador de andares: 一階 (いっかい) e 三階 (さんがい).",
  },
  "mnn04-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Acordo às 6h30 todas as manhãs. O trabalho é das 9h às 17h.",
    askHint: "Horários específicos levam に (六時半に), enquanto 毎朝 (todas as manhãs) não leva に.",
  },
  "mnn05-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "No domingo passado, fui de trem para Osaka com minha família. Ontem à noite, voltei para casa.",
    askHint: "へ indica o destino (大阪へ, 家へ), と indica companhia (家族と) e で indica o meio de transporte (電車で).",
  },
  "mnn06-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Todas as manhãs, tomo café em casa. Depois disso, compro um jornal na estação.",
    askHint: "Repare em で marcando o local da ação (家で, 駅で) e を marcando o objeto direto (コーヒーを, 新聞を).",
  },
  "mnn07-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Escrevi uma carta em japonês para um amigo. Ontem, ganhei flores bonitas da minha mãe.",
    askHint: "で indica o idioma ou ferramenta (日本語で), enquanto から ou に marca quem deu com もらいます.",
  },
  "mnn08-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Este quarto é novo. É muito silencioso, mas não é muito grande.",
    askHint: "Compare a negativa de adjetivo い (大きい → 大きくないです) com a de adjetivo な (静か → 静かじゃありません).",
  },
  "mnn09-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Como gosto de música, vou frequentemente a concertos. Como não tenho tempo hoje, não vou ler o jornal.",
    askHint: "好きです e あります usam が para o seu objeto, e から liga cada motivo diretamente ao resultado.",
  },
  "mnn10-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Perto da estação há um supermercado grande. Ao lado dele há uma cafeteria tranquila.",
    askHint: "Palavras de posição funcionam como substantivos ligados por の (駅の近くに, その隣に) e levam に antes de あります/います.",
  },
  "mnn11-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Jogo tênis duas vezes por semana. Do meu país até o Japão leva cerca de dez horas de avião.",
    askHint: "Expresse frequência com [Período] に [Número] 回, e duração aproximada com [Duração] ぐらいかかります.",
  },
  "mnn12-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "O tempo ontem esteve muito bom. Entre as estações do ano, o outono é a que eu mais gosto.",
    askHint: "Observe いい → よかったです no passado, e [Categoria] の中で [Vencedor] がいちばん para superlativos.",
  },
  "mnn13-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Amanhã vou à loja de departamentos com um amigo para comprar sapatos. Também quero uma bolsa nova.",
    askHint: "Ligue に à raiz de ます (買います → 買いに行きます) para indicar finalidade, e use ほしいです para querer um objeto.",
  },
  "mnn14-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Agora está chovendo lá fora. Com licença, por favor feche a janela.",
    askHint: "Note como a forma て serve tanto para ações em andamento (降っています) quanto para pedidos educados (閉めてください).",
  },
  "mnn15-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Não é permitido tirar fotos neste museu de arte. Mas pode tomar café no saguão.",
    askHint: "Compare 〜てはいけません (proibição) com 〜てもいいです (permissão).",
  },
  "mnn16-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Depois de terminar o trabalho, jantei no restaurante da estação. Esse lugar é barato e a comida é muito gostosa.",
    askHint: "〜てから destaca concluir a primeira ação antes de iniciar a seguinte; 安い vira 安くて para ligar à próxima oração.",
  },
  "mnn17-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "No sábado não preciso ir à empresa. Porém, preciso escrever este relatório até segunda-feira.",
    askHint: "Compare 〜なくてもいいです (não precisar) com 〜なければなりません (ter que), e note までに para prazo final.",
  },
  "mnn18-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Meu hobby é assistir a filmes antigos. Antes de ir para o trabalho, costumo ouvir trilhas sonoras de filmes.",
    askHint: "Repare na forma de dicionário tanto em 趣味は〜ことです (meu hobby é...) quanto em 行くまえに (antes de ir).",
  },
  "mnn19-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Ultimamente tem ficado mais quente aos poucos, não é? Neste fim de semana quero passear no parque, tirar fotos e coisas do tipo.",
    askHint: "Reúne adjetivo い em く + なります (暖かくなりました) e V-たり、V-たり (散歩したり、撮ったり).",
  },
  "mnn20-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Ontem fui a um restaurante de ramen novo com um amigo. Era um pouco longe, mas estava muito gostoso.",
    askHint: "Repare no passado informal em todo o texto: 行った (行きました), 遠かった (遠かったです), おいしかった (おいしかったです).",
  },
  "mnn21-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "O Tanaka disse que vai chover a partir de amanhã à tarde. Eu também acho que com certeza vai esfriar.",
    askHint: "Tanto と言っていました (discurso indireto) quanto と思います (opinião/palpite) pedem forma simples antes de と.",
  },
  "mnn22-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "O restaurante aonde fui com um amigo ontem era muito tranquilo. O macarrão que eu comi era barato e delicioso.",
    askHint: "Duas orações modificadoras: きのう友達と行ったレストラン e 私が食べたパスタ (note が para o sujeito interno).",
  },
  "mnn23-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Quando uso o dicionário, sempre anoto palavras novas no caderno. Quando esqueço um kanji, pesquiso na hora.",
    askHint: "Compare 使うとき (no momento de usar) com 忘れたとき (uma vez que esqueceu).",
  },
  "mnn24-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Quando escrevi uma redação em japonês, o professor a corrigiu para mim. Meu amigo também me ensinou gentilmente a leitura dos kanji.",
    askHint: "Compare 先生に直してもらいました (pedi/tive o professor corrigindo) com 友達も教えてくれました (meu amigo gentilmente me ensinou).",
  },
  "mnn25-reading-1": {
    instruction: "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.",
    translation: "Se chover amanhã, vou assistir a um filme em casa. Ainda assim, mesmo que esteja um pouco frio, vou fazer compras no fim da tarde.",
    askHint: "Contrasta 〜たら (se chover) com 〜くても (mesmo que esteja frio).",
  },

  // =========================================================================
  // MNN L1–L25 SPEAKING (33 items)
  // =========================================================================

  "mnn1-speak-intro": {
    cue: "Diga em voz alta: Apresente-se educadamente como estudante e diga prazer em conhecê-lo(a).",
    englishGloss: "Prazer em conhecê-lo(a), sou estudante. Muito prazer.",
    askHint: "Estrutura clássica de autoapresentação em japonês.",
  },
  "mnn3-speak-price": {
    cue: "Diga em voz alta: Pergunte a um atendente quanto custa este vinho.",
    englishGloss: "Com licença, quanto custa este vinho?",
    askHint: "N は いくらですか = Quanto custa N?",
  },
  "mnn6-speak-invite": {
    cue: "Diga em voz alta: Convide educadamente um amigo para almoçarem juntos.",
    englishGloss: "Vamos almoçar juntos? (Você não gostaria de almoçar junto comigo?)",
    askHint: "V-ませんか é um convite caloroso e delicado.",
  },
  "mnn12-speak-comparison": {
    cue: "Diga em voz alta: Diga que, entre as estações do ano, o outono é a que você mais gosta.",
    englishGloss: "Entre as estações do ano, eu gosto mais do outono.",
    askHint: "Estrutura de superlativo: [Grupo] の中で [Vencedor] がいちばん Adj です.",
  },
  "mnn14-speak-offer": {
    cue: "Diga em voz alta: Ofereça-se educadamente para carregar a bagagem de alguém.",
    englishGloss: "Posso carregar sua bagagem?",
    askHint: "V-ましょうか = Quer que eu faça X para você?",
  },
  "mnn18-speak-hobby": {
    cue: "Diga em voz alta: Conte que seu hobby é ler livros.",
    englishGloss: "Meu hobby é ler livros.",
    askHint: "趣味は V-辞書形 + ことです.",
  },
  "mnn20-speak-casual": {
    cue: "Diga em voz alta: Pergunte informalmente a um amigo se ele vai a Tóquio amanhã.",
    englishGloss: "Vai para Tóquio amanhã?",
    askHint: "Perguntas informais omitem か e usam entonação ascendente.",
  },
  "mnn24-speak-favor": {
    cue: "Diga em voz alta: Comente que o professor corrigiu sua redação para você.",
    englishGloss: "O professor corrigiu minha redação para mim.",
    askHint: "V-てもらいます destaca a gratidão sob a perspectiva de quem recebe o favor.",
  },
  "mnn01-speak-1": {
    cue: "Diga em voz alta: Comente que o Sr. Miller também é funcionário da IMC.",
    englishGloss: "O Sr. Miller também é funcionário da IMC.",
    askHint: "Use も diretamente no lugar de は (nunca はも).",
  },
  "mnn02-speak-1": {
    cue: "Diga em voz alta: Pergunte sobre o que é a revista que o ouvinte está segurando.",
    englishGloss: "Essa revista é de quê?",
    askHint: "Use 何の + Substantivo (なんの) para perguntar o assunto ou finalidade de um livro, revista ou chave.",
  },
  "mnn03-speak-1": {
    cue: "Diga em voz alta: Pergunte educadamente a um vendedor quanto custa esta gravata.",
    englishGloss: "Com licença, quanto custa esta gravata?",
    askHint: "Use [Item] はいくらですか para perguntar o preço de qualquer produto em uma loja.",
  },
  "mnn04-speak-1": {
    cue: "Diga em voz alta: Conte a alguém que você acorda às 7h todas as manhãs.",
    englishGloss: "Acordo às 7 horas todas as manhãs.",
    askHint: "7 horas se lê しちじ (não ななじ) e leva に antes do verbo.",
  },
  "mnn05-speak-1": {
    cue: "Diga em voz alta: Diga que você foi a Quioto de trem com um amigo.",
    englishGloss: "Fui a Quioto de trem com um amigo.",
    askHint: "Lembre-se de que a partícula de direção へ se pronuncia “e”.",
  },
  "mnn06-speak-1": {
    cue: "Diga em voz alta: Convide um colega de trabalho para almoçarem juntos.",
    englishGloss: "Vamos almoçar juntos?",
    askHint: "V-ませんか é mais delicado e atencioso que V-ましょう na hora de convidar alguém.",
  },
  "mnn07-speak-1": {
    cue: "Diga em voz alta: Diga que você ganhou um relógio do seu pai no seu aniversário.",
    englishGloss: "No meu aniversário, ganhei um relógio do meu pai.",
    askHint: "Com もらいました, quem deu o presente recebe に (ou から).",
  },
  "mnn08-speak-1": {
    cue: "Diga em voz alta: Diga que este trabalho é corrido, mas muito interessante.",
    englishGloss: "Este trabalho é corrido, mas é muito interessante.",
    askHint: "Ligue orações polidas com contraste usando 〜ですが、〜.",
  },
  "mnn09-speak-1": {
    cue: "Diga em voz alta: Explique que você não lê jornal porque não tem tempo.",
    englishGloss: "Como não tenho tempo, não leio jornal.",
    askHint: "A oração do motivo vem sempre primeiro, terminando em から.",
  },
  "mnn10-speak-1": {
    cue: "Diga em voz alta: Explique que o banco fica entre os correios e a livraria.",
    englishGloss: "O banco fica entre os correios e a livraria.",
    askHint: "Estrutura para “entre A e B”: A と B の 間 (あいだ) に.",
  },
  "mnn11-speak-1": {
    cue: "Diga em voz alta: Diga que você estuda japonês duas vezes por semana.",
    englishGloss: "Estudo japonês duas vezes por semana.",
    askHint: "Padrão de frequência: [Período] に [Número] 回 (ex.: 一週間に二回).",
  },
  "mnn12-speak-1": {
    cue: "Diga em voz alta: Diga que você gosta mais do inverno do que do verão.",
    englishGloss: "Gosto mais do inverno do que do verão.",
    askHint: "Coloque o termo de referência antes de より e a opção preferida antes de のほうが.",
  },
  "mnn13-speak-1": {
    cue: "Diga em voz alta: Diga que você quer ir a Quioto ver templos.",
    englishGloss: "Quero ir a Quioto para ver templos.",
    askHint: "Combine os dois padrões da L13: 見に行きます + たい → 見に行きたいです.",
  },
  "mnn14-speak-1": {
    cue: "Diga em voz alta: Peça educadamente para alguém falar um pouco mais devagar.",
    englishGloss: "Com licença, por favor fale um pouco mais devagar.",
    askHint: "Comece suavemente com すみませんが、 antes de um pedido com 〜てください.",
  },
  "mnn15-speak-1": {
    cue: "Diga em voz alta: Pergunte educadamente se pode se sentar aqui.",
    englishGloss: "Com licença, posso me sentar aqui?",
    askHint: "座ります (Grupo 1) → 座って + もいいですか; o local onde se senta leva に (ここに).",
  },
  "mnn16-speak-1": {
    cue: "Diga em voz alta: Encadeie sua rotina matinal — acordar, tomar café e ir para a empresa.",
    englishGloss: "Acordo de manhã, tomo café e vou para a empresa.",
    askHint: "Somente o último verbo (行きます) carrega o tempo verbal de toda a sequência.",
  },
  "mnn17-speak-1": {
    cue: "Diga em voz alta: Tranquilize um amigo dizendo “Por favor, não se preocupe. Está tudo bem.”",
    englishGloss: "Por favor, não se preocupe. Está tudo bem.",
    askHint: "Grupo 3 します → しない + でください = しないでください.",
  },
  "mnn18-speak-1": {
    cue: "Diga em voz alta: Pergunte se é possível pagar com cartão de crédito aqui.",
    englishGloss: "Posso pagar com cartão de crédito aqui?",
    askHint: "Forma de dicionário (払う) + ことができますか pergunta se algo é possível ou permitido.",
  },
  "mnn19-speak-1": {
    cue: "Diga em voz alta: Conte a um amigo que você já escalou o Monte Fuji uma vez.",
    englishGloss: "Já escalei o Monte Fuji uma vez.",
    askHint: "V-た + ことがあります expressa experiência de vida; 登る usa に para a montanha.",
  },
  "mnn20-speak-1": {
    cue: "Diga em voz alta: Convide informalmente um amigo próximo para almoçar amanhã.",
    englishGloss: "Vamos almoçar juntos amanhã?",
    askHint: "A forma negativa simples com entonação ascendente (食べない？) é o equivalente informal de 食べませんか。",
  },
  "mnn21-speak-1": {
    cue: "Diga em voz alta: Compartilhe sua opinião de que Tóquio é muito conveniente.",
    englishGloss: "Acho que Tóquio é muito conveniente.",
    askHint: "Não omita だ com adjetivos な e substantivos antes de と思います: 便利だと思います.",
  },
  "mnn22-speak-1": {
    cue: "Diga em voz alta: Explique que você não tem tempo para tomar café da manhã.",
    englishGloss: "Não tenho tempo para tomar café da manhã.",
    askHint: "Coloque a oração verbal na forma simples logo antes de 時間: 朝ごはんを食べる時間.",
  },
  "mnn23-speak-1": {
    cue: "Diga em voz alta: Dê direções — se virar à direita naquela esquina, há um banco.",
    englishGloss: "Se virar à direita naquela esquina, há um banco.",
    askHint: "V-辞書形 + と é o padrão clássico para indicar caminhos e direções.",
  },
  "mnn24-speak-1": {
    cue: "Diga em voz alta: Conte a alguém que seu amigo gentilmente levou você até a estação.",
    englishGloss: "Meu amigo gentilmente me levou até a estação.",
    askHint: "Quando alguém faz uma gentileza para você, coloque a pessoa como sujeito (が/は) e use 〜てくれました.",
  },
  "mnn25-speak-1": {
    cue: "Diga em voz alta: Peça ao seu amigo para ligar quando chegar à estação.",
    englishGloss: "Por favor, me ligue quando chegar à estação.",
    askHint: "Passado simples + ら (着いた → 着いたら) combina perfeitamente com pedidos como 〜てください.",
  },

  // =========================================================================
  // MNN L1–L25 TRANSFORM (25 items)
  // =========================================================================

  "mnn01-transform-1": {
    cue: "Transforme esta afirmação em uma pergunta polida de sim/não.",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Basta adicionar か ao final de uma frase com です — a ordem das palavras não muda.",
    askHint: "Perguntas de sim/não em japonês mantêm exatamente a mesma ordem das palavras e apenas acrescentam か no final.",
  },
  "mnn02-transform-1": {
    cue: "Combine em uma única pergunta de alternativa (“Isto é um ‘1’ ou um ‘7’?”).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Coloque duas perguntas com 〜ですか lado a lado para perguntar “É A ou B?” (responde-se diretamente, sem はい/いいえ).",
    askHint: "Padrão: [Tópico] は A ですか、B ですか。",
  },
  "mnn03-transform-1": {
    cue: "Deixe esta indicação mais polida para um cliente usando こちら・そちら・あちら.",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "あちら é o equivalente polido de あそこ ao orientar visitantes ou clientes.",
    askHint: "ここ → こちら · そこ → そちら · あそこ → あちら · どこ → どちら.",
  },
  "mnn04-transform-1": {
    cue: "Reescreva para dizer que você não trabalhou ontem (passado negativo).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Substitua 毎日 por きのう (sem に) e passe 働きます para o passado negativo 働きませんでした.",
    askHint: "働きます (presente) → 働きませんでした (passado negativo).",
  },
  "mnn05-transform-1": {
    cue: "Mude para negação total (“Não fui a lugar nenhum no domingo”).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Palavra interrogativa + も + verbo negativo expressa “nenhum lugar / nada / ninguém”.",
    askHint: "どこへも (ou どこも) sempre acompanha um verbo na negativa, como 行きませんでした.",
  },
  "mnn06-transform-1": {
    cue: "Transforme esta afirmação em uma sugestão amigável (“Vamos descansar um pouco”).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Troque 〜ます por 〜ましょう para sugerir fazer algo juntos (“Vamos…”).",
    askHint: "V-ましょう é ótimo quando ambos já compartilham o plano ou para aceitar um convite.",
  },
  "mnn07-transform-1": {
    cue: "Reescreva sob a perspectiva da Maria usando もらいました (“Maria ganhou flores do Sr. Miller”).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Coloque quem recebe como tópico (マリアさんは), marque quem deu com に ou から e troque あげました por もらいました.",
    askHint: "Doador は Receptor に あげました ↔ Receptor は Doador に/から もらいました.",
  },
  "mnn08-transform-1": {
    cue: "Una estas duas frases contrastantes com が (“mas”).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Coloque が logo após o primeiro です para contrastar duas afirmações de forma natural.",
    askHint: "Use そして quando ambas as qualidades têm o mesmo tom, e が quando há contraste.",
  },
  "mnn09-transform-1": {
    cue: "Combine em uma única frase de causa e efeito usando から.",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Anexe から diretamente após ありません para ligar o motivo ao resultado.",
    askHint: "Estrutura: [Oração do motivo] から、[Oração do resultado]。",
  },
  "mnn10-transform-1": {
    cue: "Mude o tópico para o dicionário (“Meu dicionário está em cima da mesa”).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Leve o objeto já conhecido para o início com は, seguido de [Local] に あります.",
    askHint: "Local に N が あります (apresentando o que há lá) ↔ N は Local に あります (dizendo onde N está).",
  },
  "mnn11-transform-1": {
    cue: "Transforme esta afirmação em uma pergunta sobre quanto tempo leva.",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Substitua a duração (十五分ぐらい) por どのくらい e adicione か ao verbo.",
    askHint: "Tanto どのくらい quanto どれくらい são naturais para perguntar “mais ou menos quanto tempo”.",
  },
  "mnn12-transform-1": {
    cue: "Reescreva esta frase no passado de adjetivo い para o passado negativo (“não esteve ocupado”).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Retire o い final de 忙しい e adicione くなかったです para o passado negativo.",
    askHint: "忙しい → 忙しくないです (presente neg.) → 忙しくなかったです (passado neg.).",
  },
  "mnn13-transform-1": {
    cue: "Reescreva para expressar desejo (“Quero viajar para o Japão”).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Substitua 〜ます por 〜たいです no verbo final para dizer que você quer fazer aquilo.",
    askHint: "〜たい conjuga-se exatamente como um adjetivo い: 行きたくないです · 行きたかったです.",
  },
  "mnn14-transform-1": {
    cue: "Reescreva como uma ação acontecendo agora (“Sato está tomando café agora”).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "No Grupo 1, み muda para んで (飲みます → 飲んで); depois adicione います para ação em andamento.",
    askHint: "飲みます → 飲んで + います = 飲んでいます.",
  },
  "mnn15-transform-1": {
    cue: "Transforme em uma regra proibindo fumar aqui (“Não é permitido fumar aqui”).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Forme a forma て (吸います → 吸って) e acrescente はいけません para indicar proibição.",
    askHint: "Atenção: a partícula は em 〜てはいけません se pronuncia “wa”.",
  },
  "mnn16-transform-1": {
    cue: "Una estas duas frases em uma só encadeando o primeiro adjetivo い.",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Retire o い final de 新しい e adicione くて para conectar naturalmente a きれいです.",
    askHint: "Lembre-se: いい encadeia-se como よくて (ex.: 頭がよくて親切です).",
  },
  "mnn17-transform-1": {
    cue: "Transforme em um pedido negativo polido (“Por favor, não esqueça seu passaporte”).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "忘れます é do Grupo 2: retire ます, adicione ない (忘れない) e anexe でください.",
    askHint: "Padrão: V-ない + でください (“Por favor, não faça V”).",
  },
  "mnn18-transform-1": {
    cue: "Combine as duas frases usando 〜まえに (“Lavo as mãos antes da refeição”).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Use V-辞書形 + まえに (食事をするまえに) ou N の + まえに (食事のまえに) para “antes de fazer”.",
    askHint: "します → する (forma de dicionário), ou use o substantivo diretamente: 食事のまえに.",
  },
  "mnn19-transform-1": {
    cue: "Combine em atividades exemplares de fim de semana usando 〜たり、〜たりします.",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Forme 〜たり a partir da forma た (読んで → 読んだり, 聞いて → 聞いたり) e finalize com します.",
    askHint: "Atenção à sonorização em 読む → 読んだり (não 読んたり), e não esqueça o します no final.",
  },
  "mnn20-transform-1": {
    cue: "Reescreva a frase polida para a forma simples informal (普通形).",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Substantivos mudam です → だ (雨だ), ですが suaviza para だけど/だが, e o verbo em ます vai para a forma de dicionário (行く).",
    askHint: "Converta AMBAS as orações: 雨です → 雨だ e 行きます → 行く.",
  },
  "mnn21-transform-1": {
    cue: "Transforme a afirmação em suposição/opinião sua usando 〜と思います.",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Converta o predicado citado para a forma simples (帰りました → 帰った) antes de acrescentar と思います.",
    askHint: "O passado simples de 帰ります é 帰った.",
  },
  "mnn23-transform-1": {
    cue: "Combine em um resultado automático de máquina usando 〜と.",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Forma de dicionário + と liga uma ação diretamente ao seu resultado mecânico inevitável.",
    askHint: "押します → 押す (forma de dicionário) + と.",
  },
  "mnn24-transform-1": {
    cue: "Reescreva para expressar gratidão sob sua perspectiva usando 〜てくれました.",
    placeholder: "Digite a frase reescrita em japonês...",
    explanation: "Troque 書きました → 書いてくれました (e omita 私に, já subentendido em くれます).",
    askHint: "書きます → 書いて + くれました.",
  },
  "notes-jp-transform-ikuratem": {
    cue: "Expresse “Por mais que eu pense, não entendo” usando いくら〜ても.",
    placeholder: "いくら...",
    explanation: "いくら + forma て + も significa “por mais que...”.",
    askHint: "Funciona com qualquer verbo ou adjetivo: いくら高くても買います (Por mais caro que seja, vou comprar).",
  },
  "mnn22-transform-modifier": {
    cue: "Transforme em uma oração modificadora de substantivo (“o livro que comprei ontem”).",
    placeholder: "きのう...",
    explanation: "Coloque a oração modificadora na forma simples diretamente antes do substantivo (sem の entre eles).",
    askHint: "Dentro de uma oração modificadora, o sujeito usa が em vez de は: 私が作ったケーキ.",
  },

  // =========================================================================
  // MNN L1–L25 PRODUCE (25 items)
  // =========================================================================

  "mnn01-produce-1": {
    cue: "Apresente-se ou apresente um colega com sua afiliação usando N1 は N2 の N3 です.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Coloque a instituição primeiro, seguida de の e do cargo/papel (ex.: IMCの社員, さくら大学の学生).",
    askHint: "Lembre-se: em N1 の N2, o grupo mais amplo (N1) vem antes do cargo/função (N2).",
  },
  "mnn02-produce-1": {
    cue: "Aponte para um objeto e diga sobre o que ele é ou a quem pertence usando これ/それ/この/その e の.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "の indica tanto assunto (カメラの雑誌) quanto posse (わたしの傘 / わたしのです).",
    askHint: "Certifique-se de que これ/それ fiquem sozinhos, enquanto この/その vêm logo antes de um substantivo.",
  },
  "mnn03-produce-1": {
    cue: "Pergunte onde fica um setor de um prédio, ou pergunte o preço/origem de um item.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Use どこ/どちら para locais e いくら para preços — ambos terminam com ですか.",
    askHint: "Acrescente すみません no início para soar natural ao falar com atendentes.",
  },
  "mnn04-produce-1": {
    cue: "Descreva parte da sua rotina diária usando um horário com に ou um intervalo com から〜まで.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Use に para um horário pontual antes de um verbo, ou から〜まで para um período de início e fim.",
    askHint: "Atenção às leituras irregulares das horas: 四時 (よじ), 七時 (しちじ), 九時 (くじ).",
  },
  "mnn05-produce-1": {
    cue: "Escreva aonde você foi (ou vai), com quem (と) e em que transporte viajou (で).",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Combine Pessoa と + Transporte で + Local へ antes de 行きます・来ます・帰ります.",
    askHint: "Se foi sozinho(a), use 一人で; se foi a pé, use 歩いて.",
  },
  "mnn06-produce-1": {
    cue: "Escreva uma frase sobre uma ação que você faz em um lugar específico usando Local で Objeto を V.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "で marca o local de uma ação ativa, enquanto を marca o objeto direto do verbo.",
    askHint: "Lembre-se: 会います (encontrar) usa Pessoa に (友達に会います), não を.",
  },
  "mnn07-produce-1": {
    cue: "Escreva uma frase sobre fazer algo com uma ferramenta/idioma (で), ou dar/receber algo (あげます・もらいます).",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Use で para ferramentas e idiomas (はしで, 日本語で) e に/から para verbos de dar e receber.",
    askHint: "Tente usar もう〜ました ou まだです se quiser acrescentar se já terminou ou não.",
  },
  "mnn08-produce-1": {
    cue: "Descreva uma cidade, quarto ou comida usando um adjetivo い ou な com とても ou あまり.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Combine とても com adjetivos na afirmativa e あまり com formas negativas (〜くないです / 〜じゃありません).",
    askHint: "Antes de um substantivo: 高い山 (adjetivo い) vs. 静かな町 (adjetivo な).",
  },
  "mnn09-produce-1": {
    cue: "Escreva sobre algo de que você gosta, em que é bom ou que entende (com が), ou dê um motivo com から.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Lembre-se de usar が antes de 好き・きらい・上手・下手・わかります・あります.",
    askHint: "Combine よく/少し com verbos na afirmativa, e あまり/ぜんぜん com verbos na negativa.",
  },
  "mnn10-produce-1": {
    cue: "Descreva onde algo ou alguém está usando uma palavra de posição (上・下・中・隣・近く・間) e あります/います.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Ligue o objeto de referência à palavra de posição com の e marque todo o local com に.",
    askHint: "Lembre-se: あります para coisas inanimadas e plantas; います para pessoas e animais.",
  },
  "mnn11-produce-1": {
    cue: "Diga com que frequência faz uma atividade (Período に 〜回) ou quanto tempo leva um trajeto (〜かかります).",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Coloque os contadores logo antes do verbo, sem partícula depois deles, e marque o período com に.",
    askHint: "Acrescente ぐらい após uma duração para indicar “aproximadamente” (ex.: 三十分ぐらい).",
  },
  "mnn12-produce-1": {
    cue: "Compare dois itens com より / のほうが, ou indique sua escolha número 1 com 〜の中で〜がいちばん.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Use より/のほうが para dois itens e の中で + がいちばん para três ou mais.",
    askHint: "Palavras interrogativas para superlativos: 何 / どこ / いつ / だれ がいちばん〜ですか.",
  },
  "mnn13-produce-1": {
    cue: "Escreva algo que você quer (ほしいです), quer fazer (〜たいです) ou vai a algum lugar fazer (〜に行きます).",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Use ほしいです para substantivos, 〜たいです para ações e raiz de ます + に + 行きます para finalidade.",
    askHint: "Lembre-se de que tanto ほしい quanto 〜たい expressam seus próprios desejos (ou perguntam os do ouvinte).",
  },
  "mnn14-produce-1": {
    cue: "Faça um pedido educado usando V-てください ou ofereça ajuda usando V-ましょうか.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Use forma て + ください para pedidos e raiz de ます + ましょうか para oferecer ajuda.",
    askHint: "Confira o grupo do verbo antes de montar a forma て!",
  },
  "mnn15-produce-1": {
    cue: "Peça permissão (〜てもいいですか), indique uma regra (〜てはいけません) ou diga onde mora/trabalha (〜ています).",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "A L15 amplia a forma て para permissão, proibição e estados duradouros como 住んでいます ou 結婚しています.",
    askHint: "Atenção à sonorização: 住みます → 住んで + います = 住んでいます.",
  },
  "mnn16-produce-1": {
    cue: "Encadeie duas ações em sequência (〜て、〜 / 〜てから、〜) ou encadeie dois adjetivos (〜くて / 〜で).",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Use a forma て para sequenciar ações em ordem e くて/で para conectar qualidades compatíveis.",
    askHint: "Evite encadear adjetivos de tons opostos com くて/で — use が (“mas”) para contraste.",
  },
  "mnn17-produce-1": {
    cue: "Escreva uma frase usando V-ないでください, V-なければなりません ou V-なくてもいいです.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Todos os três padrões da L17 são formados diretamente a partir da forma ない.",
    askHint: "Atenção aos verbos do Grupo 1 terminados em い (買います → 買わない, não 買あない) e a 来ます → 来ない (こない).",
  },
  "mnn18-produce-1": {
    cue: "Escreva uma frase contando qual é o seu hobby usando 趣味は〜ことです.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Anexar こと a um verbo na forma de dicionário transforma a ação em uma expressão nominal (“tirar fotos”).",
    askHint: "Lembre-se de usar a forma de dicionário logo antes de ことです (ex.: 撮ること, 読むこと, 料理を作ること).",
  },
  "mnn19-produce-1": {
    cue: "Escreva uma frase descrevendo uma mudança de clima, estação ou habilidade usando 〜くなります ou 〜になります.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Adjetivos い trocam o い final por く (寒い → 寒くなります), enquanto adjetivos な e substantivos levam に (上手になります).",
    askHint: "Exemplos: 暖かくなりました, 暗くなりました, 日本語が上手になりました.",
  },
  "mnn20-produce-1": {
    cue: "Escreva uma frase informal na forma simples para um amigo sobre algo que você fez (ou não fez) ontem.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "O passado simples usa a forma た (見た, 行った, 飲んだ) ou 〜なかった para o passado negativo.",
    askHint: "Mantenha a frase inteira na forma simples — evite です ou ます.",
  },
  "mnn21-produce-1": {
    cue: "Compartilhe sua opinião sobre uma cidade, estação do ano ou o estudo de japonês usando forma simples + と思います.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Use と思います para expressar opiniões pessoais ou suposições com naturalidade.",
    askHint: "Confira a forma simples logo antes de と: adjetivo い fica igual; adjetivo な e substantivo acrescentam だ.",
  },
  "mnn22-produce-1": {
    cue: "Descreva um lugar onde você quer morar ou algo que comprou/ganhou usando uma oração modificadora de substantivo.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Coloque toda a oração descritiva na forma simples diretamente antes do substantivo que ela modifica.",
    askHint: "Exemplos: 静かなところに住みたいです / きのう買った本はおもしろいです.",
  },
  "mnn23-produce-1": {
    cue: "Escreva uma frase sobre algo que você faz quando está cansado, livre ou viajando usando 〜とき.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Ligue とき a verbos na forma simples, adjetivos い, adjetivos な + な (ひまなとき) ou substantivo + の (休みのとき).",
    askHint: "Observe a ligação: 疲れたとき (verbo), 寒いとき (adj. い), ひまなとき (adj. な), 子どものとき (substantivo).",
  },
  "mnn24-produce-1": {
    cue: "Escreva uma frase sobre um favor que alguém fez para você (ou você fez para alguém) usando 〜てくれました, 〜てもらいました ou 〜てあげました.",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "Os verbos de dar e receber favores deixam o japonês mais caloroso e ancorado na perspectiva de quem fala.",
    askHint: "Atenção às partículas: が + くれます, に + もらいます / あげます.",
  },
  "mnn25-produce-1": {
    cue: "Escreva uma frase sobre um plano ou determinação usando 〜たら (“se / quando”) ou 〜ても / 〜でも (“mesmo que”).",
    placeholder: "Escreva sua própria frase em japonês...",
    explanation: "〜たら define uma condição ou gatilho futuro; 〜ても / 〜でも indica que o resultado vale mesmo assim.",
    askHint: "Exemplos: 雨が降ったら家にいます / 高くてもこの靴を買いたいです.",
  },

  // =========================================================================
  // MNN L1–L25 CLOZE (41 items)
  // =========================================================================

  "mnn2-cloze-no-possession": {
    cue: "Preencha com a partícula que liga assunto e substantivo (“um livro de japonês”)",
    explanation: "N1 の N2 indica sobre o que é N2 (日本語の本) ou a quem pertence (わたしの本).",
    askHint: "Ligue dois substantivos com の.",
  },
  "mnn4-cloze-past-neg": {
    cue: "Coloque 勉強します no passado negativo polido (“Não estudei ontem”)",
    explanation: "O passado negativo polido troca ます → ませんでした.",
    askHint: "4 formas polidas: ます / ません / ました / ませんでした.",
  },
  "mnn5-cloze-he-de": {
    cue: "Preencha com a partícula de meio de transporte (“de Shinkansen”)",
    explanation: "で marca o veículo ou meio de transporte.",
    askHint: "Pessoa と · Transporte で · Local へ.",
  },
  "mnn7-cloze-tool-de": {
    cue: "Preencha com a partícula de ferramenta/idioma (“escrevi uma carta em japonês”)",
    explanation: "で marca ferramentas, utensílios (はしで) e idiomas (日本語で) usados para realizar uma ação.",
    askHint: "はしで食べる, パソコンで書く, 日本語で話す.",
  },
  "mnn8-cloze-ii-neg": {
    cue: "Coloque o adjetivo irregular いい na negativa polida (“O tempo hoje não está muito bom”)",
    explanation: "いい usa sempre o radical よ- ao se conjugar: よくないです, よかったです.",
    askHint: "Nunca diga いくないです — sempre よくないです!",
  },
  "mnn9-cloze-kara": {
    cue: "Conecte o motivo (“Como não tenho tempo, não assisto à TV”)",
    explanation: "[Motivo] から、[Resultado] estabelece uma ligação clara de causa e efeito.",
    askHint: "O motivo vem sempre ANTES de から em japonês.",
  },
  "mnn11-cloze-frequency": {
    cue: "Preencha com a partícula de frequência (“duas vezes por semana”)",
    explanation: "Expresse frequência com [Período] に [Número] 回.",
    askHint: "一週間に二回 (duas vezes por semana), 一か月に一回 (uma vez por mês).",
  },
  "mnn12-cloze-past-adj": {
    cue: "Coloque おもしろい no passado polido (“O filme de ontem foi interessante”)",
    explanation: "Adjetivos い perdem o い final e recebem かったです no passado polido.",
    askHint: "O passado negativo perde い e acrescenta くなかったです (おもしろくなかったです).",
  },
  "mnn13-cloze-tai": {
    cue: "Diga “Quero viajar para o Japão” usando raiz de V-ます + たいです",
    explanation: "Retire ます e anexe たいです (行きます → 行きたいです).",
    askHint: "〜たい conjuga-se exatamente como um adjetivo い (行きたくないです, 行きたかったです).",
  },
  "mnn14-cloze-te-request": {
    cue: "Coloque 話す na forma て para um pedido educado (“Por favor, fale um pouco mais devagar”)",
    explanation: "No Grupo I, し → して (話します → 話して) + ください.",
    askHint: "Forma て do Grupo I: いちり→って · みびに→んで · き→いて · ぎ→いで · し→して.",
  },
  "mnn16-cloze-adj-chain": {
    cue: "Encadeie o adjetivo い 広い (“Este quarto é espaçoso e claro”)",
    explanation: "Adjetivos い perdem o い final e recebem くて para se ligar a outro adjetivo.",
    askHint: "Adj. い → くて (広くて); Adj. な / Substantivo → で (静かで).",
  },
  "mnn18-cloze-maeni": {
    cue: "Use a forma de dicionário antes de まえに (“Antes de dormir, li um livro”)",
    explanation: "Mesmo quando o verbo principal está no passado (読みました), o verbo antes de まえに fica SEMPRE na forma de dicionário!",
    askHint: "Nunca use passado antes de まえに: sempre V-辞書形 + まえに.",
  },
  "mnn20-cloze-plain-past-neg": {
    cue: "Converta 行きませんでした para a forma simples informal (“Não fui ontem”)",
    explanation: "O passado negativo simples troca o い da forma ない por かった (行かない → 行かなかった).",
    askHint: "ない → なかった (igualzinho a um adjetivo い!).",
  },
  "mnn21-cloze-to-omou": {
    cue: "Expresse uma opinião na forma simples (“Acho que vai chover amanhã”)",
    explanation: "Use sempre a forma simples diretamente antes de と思います (降ると思います, 便利だと思います).",
    askHint: "Forma simples + と思います (mantenha だ em substantivos e adjetivos な!).",
  },
  "mnn23-cloze-toki-tense": {
    cue: "Escolha entre forma de dicionário e forma た: “Ao ir para o Japão (antes de embarcar), comprei uma mala nova”",
    explanation: "Forma de dicionário + とき = antes ou a caminho da ação; forma た + とき = depois de chegar/concluir a ação.",
    askHint: "行くとき = antes de ir; 行ったとき = uma vez lá.",
  },
  "mnn24-cloze-tekureru": {
    cue: "Expresse que seu amigo gentilmente levou você até a estação (“送ってくれました”)",
    explanation: "Quando alguém gentilmente faz uma ação para VOCÊ, anexe くれます à forma て.",
    askHint: "Compare: 友達が送ってくれました vs. 友達に送ってもらいました.",
  },
  "mnn01-cloze-1": {
    cue: "Complete a cópula negativa polida (“Não sou médico”)",
    explanation: "A negativa polida de です é じゃありません (ou, mais formalmente, ではありません).",
    askHint: "Na fala do dia a dia, じゃありません é o padrão; ではありません é mais formal.",
  },
  "mnn02-cloze-1": {
    cue: "Escolha o demonstrativo para um objeto perto do ouvinte (“essa bolsa”)",
    explanation: "Como かばん vem logo em seguida, use o modificador その em vez do pronome isolado それ.",
    askHint: "こ = perto de mim, そ = perto de você, あ = longe de ambos.",
  },
  "mnn03-cloze-1": {
    cue: "Pergunte onde um produto foi fabricado (“De onde é este carro?”)",
    explanation: "どこの + Substantivo pergunta o país de origem ou fabricante de um produto.",
    askHint: "Responda com [País/Fabricante] の [Substantivo] です (ex.: ドイツの車です).",
  },
  "mnn04-cloze-1": {
    cue: "Coloque o verbo no passado negativo polido (“Não estudei ontem à noite”)",
    explanation: "O passado negativo polido acrescenta でした à forma negativa 〜ません.",
    askHint: "As 4 terminações polidas: 〜ます · 〜ません · 〜ました · 〜ませんでした.",
  },
  "mnn05-cloze-1": {
    cue: "Insira a partícula para meio de transporte (“de ônibus”)",
    explanation: "で marca o veículo ou meio de transporte (バスで, 電車で, 自転車で).",
    askHint: "Use で para qualquer veículo, exceto ir a pé, que é simplesmente 歩いて.",
  },
  "mnn06-cloze-1": {
    cue: "Forme um convite educado (“Vamos ver um filme juntos amanhã?”)",
    explanation: "Troque 〜ます por 〜ませんか para convidar alguém educadamente a fazer algo com você.",
    askHint: "Para aceitar o convite, responda com ええ、見ましょう！",
  },
  "mnn07-cloze-1": {
    cue: "Preencha com o passado de “pegar emprestado (de alguém)”",
    explanation: "Pessoa に/から Objeto を 借ります significa pegar algo emprestado de alguém.",
    askHint: "Atenção ao par: 貸します (emprestar para) vs. 借ります (pegar emprestado de).",
  },
  "mnn08-cloze-1": {
    cue: "Dê a forma negativa do adjetivo irregular いい (“não é muito bom”)",
    explanation: "いい conjuga-se a partir de seu radical original よ- (いい → よくないです, nunca いくないです).",
    askHint: "Todas as formas flexionadas de いい usam よ-: よくないです, よかったです, よくなかったです.",
  },
  "mnn09-cloze-1": {
    cue: "Conecte o motivo ao resultado (“Como tenho prova amanhã, vou estudar hoje à noite”)",
    explanation: "Coloque から logo após a oração do motivo para indicar “porque / como”.",
    askHint: "Você também pode responder a どうしてですか com [Motivo] からです.",
  },
  "mnn10-cloze-1": {
    cue: "Insira a partícula para uma lista parcial de exemplos (“carteira, chaves e outras coisas”)",
    explanation: "や conecta exemplos representativos (muitas vezes com など), enquanto と lista todos os itens de forma completa.",
    askHint: "A と B = A e B (lista completa); A や B など = A, B e outras coisas.",
  },
  "mnn11-cloze-1": {
    cue: "Escreva o contador para “quatro pessoas” (atenção à leitura!)",
    explanation: "Quatro pessoas lê-se よにん (nunca しにん). Lembre-se de que 一人 (ひとり) e 二人 (ふたり) também são irregulares.",
    askHint: "Contador de pessoas: ひとり · ふたり · さんにん · よにん · ごにん.",
  },
  "mnn12-cloze-1": {
    cue: "Conjugue o adjetivo い no passado polido (“A viagem da semana passada foi muito divertida”)",
    explanation: "Para adjetivos い, troque o い final por かったです para formar o passado polido.",
    askHint: "楽しい → 楽しかったです (passado af.) · 楽しくなかったです (passado neg.).",
  },
  "mnn13-cloze-1": {
    cue: "Indique a finalidade de ir ao museu de arte (“para ver quadros”)",
    explanation: "Retire ます de 見ます e adicione に antes de 行きます・来ます・帰ります para expressar finalidade.",
    askHint: "Se a finalidade for um substantivo de ação (como 旅行 ou 買い物), adicione に diretamente: 旅行に行きます.",
  },
  "mnn14-cloze-1": {
    cue: "Use a forma て de 書きます para fazer um pedido educado (“Por favor, escreva seu nome e endereço aqui”)",
    explanation: "Verbos do Grupo 1 terminados em き mudam para いて na forma て (書きます → 書いて; exceção: 行きます → 行って).",
    askHint: "き → いて · ぎ → いで · し → して · い/ち/り → って · み/び/に → んで.",
  },
  "mnn15-cloze-1": {
    cue: "Dê a resposta negativa natural para 知っていますか (“Não, não sei”)",
    explanation: "Embora a afirmativa seja 知っています, a negativa é sempre 知りません (nunca 知っていません).",
    askHint: "Memorize o par: はい、知っています ↔ いいえ、知りません.",
  },
  "mnn16-cloze-1": {
    cue: "Use V-てから para dizer “depois de lavar as mãos”",
    explanation: "Forme a forma て (洗います → 洗って) e acrescente から para destacar concluir a primeira ação antes.",
    askHint: "V1-てから、V2 destaca a sequência: “depois de fazer V1, então V2”.",
  },
  "mnn18-cloze-1": {
    cue: "Passe para a forma de dicionário para expressar habilidade (“sabe nadar 100 metros”)",
    explanation: "Verbos do Grupo 1 trocam o som em i antes de ます pelo som em u correspondente: 泳ぎます → 泳ぐ.",
    askHint: "Forma de dicionário + ことができます expressa habilidade ou possibilidade.",
  },
  "mnn20-cloze-1": {
    cue: "Converta o passado negativo polido para a forma simples informal (“não li”)",
    explanation: "O passado negativo simples troca 〜ない por 〜なかった: 読まない → 読まなかった.",
    askHint: "Parta da forma ない (読まない) e conjugue ない como um adjetivo い no passado (なかった).",
  },
  "mnn21-cloze-1": {
    cue: "Coloque o adjetivo な na forma simples antes de と思います (“Acho que os trens do Japão são convenientes”)",
    explanation: "Adjetivos な e substantivos precisam incluir だ na afirmativa simples antes de と思います (便利だと思います).",
    askHint: "Lembre-se: adj. い não leva だ (高いと思います), mas adj. な e substantivo precisam de だ (便利だと思います).",
  },
  "mnn22-cloze-1": {
    cue: "Use a forma progressiva simples para modificar 人 (“a pessoa que está lendo um livro ali”)",
    explanation: "Mude 読んでいます para a forma simples 読んでいる antes do substantivo 人.",
    askHint: "Ação em andamento modificando um substantivo = V-ている + Substantivo.",
  },
  "mnn23-cloze-1": {
    cue: "Use o tempo certo antes de とき (“Quando fui ao Japão [já tendo chegado], comprei um quimono em Quioto”)",
    explanation: "Como comprar o quimono em Quioto aconteceu DEPOIS de chegar ao Japão, use a forma た (行ったとき).",
    askHint: "行くとき = antes / a caminho do Japão; 行ったとき = depois de chegar ao Japão.",
  },
  "mnn24-cloze-1": {
    cue: "Expresse receber um favor usando 〜てもらいました (“pedi para um amigo tirar uma foto / um amigo tirou uma foto para mim”)",
    explanation: "Com Pessoa に indicando quem fez o favor, combine V-て com もらいました (撮ってもらいました).",
    askHint: "撮る (Grupo 1) → 撮って + もらいました.",
  },
  "mnn25-cloze-1": {
    cue: "Forme a condicional 〜たら (“Quando o trabalho terminar, vamos comer juntos?”)",
    explanation: "Construa 〜たら diretamente a partir da forma た: 終わる → 終わった → 終わったら.",
    askHint: "Diferente de 〜と, 〜たら pode ser seguido de convites (〜ませんか), desejos ou pedidos.",
  },
  "mnn19-cloze-kotogaaru": {
    cue: "Expresse uma experiência de vida passada (“Já escalei o Monte Fuji”)",
    explanation: "Forma た + ことがあります expressa já ter vivido uma experiência ao menos uma vez.",
    askHint: "Compare: Forma de dicionário + ことがあります = “às vezes acontece”.",
  },
  "mnn17-cloze-nakereba": {
    cue: "Expresse obrigação (“Preciso devolver o livro até sexta-feira”)",
    explanation: "Retire o い da forma ない (返さない → 返さな) e acrescente ければなりません.",
    askHint: "Não precisar = 〜なくてもいいです (返さなくてもいいです).",
  },

  // =========================================================================
  // MNN L1–L25 NUANCE (40 items)
  // =========================================================================

  "mnn1-nuance-wa-mo": {
    prompt: "Você já disse que Tanaka é estudante. Agora quer dizer “Miller também é estudante”. Qual partícula substitui は?",
    optionExplanations: [
      "も substitui completamente は quando o mesmo predicado se aplica a outra pessoa.",
      "Nunca junte は e も — も toma o lugar de は.",
    ],
    askHint: "Regra: は → も (nunca はも).",
  },
  "mnn2-nuance-kore-kono": {
    prompt: "Como se diz “Este livro é meu”?",
    optionExplanations: [
      "この vem ligado diretamente antes de um substantivo (この本), e わたしの significa “meu”.",
      "これ fica sozinho como pronome e não pode preceder diretamente um substantivo — use この.",
    ],
    askHint: "Isolados: これ・それ・あれ; antes de substantivo: この・その・あの + N.",
  },
  "mnn3-nuance-koko-kochira": {
    prompt: "Qual é a forma mais polida de perguntar a uma pessoa recém-conhecida “De onde você é?”",
    optionExplanations: [
      "お国 + どちら é o equivalente polido de 国 + どこ.",
      "これ aponta para objetos, não para lugares ou países — use どこ ou o polido どちら.",
    ],
    askHint: "ここ/そこ/あそこ/どこ → polido: こちら/そちら/あちら/どちら.",
  },
  "mnn4-nuance-time-ni": {
    prompt: "Qual frase usa a partícula de tempo に corretamente?",
    optionExplanations: [
      "Horários específicos levam に (七時に), enquanto palavras relativas como 毎朝, 今日 e 明日 nunca levam に.",
      "Nunca acrescente に a 毎朝, 毎日, 今日, きのう ou あした.",
    ],
    askHint: "Use に para horários/datas numeradas e dias da semana; omita に em 毎日/今日/あした.",
  },
  "mnn5-nuance-aruite": {
    prompt: "Como se diz “Vou a pé até a estação”?",
    optionExplanations: [
      "歩いて (“a pé”) já é uma forma verbal e nunca leva で.",
      "Use で com veículos (電車で, バスで), nunca com 歩いて.",
    ],
    askHint: "Veículo + で (電車で行きます), mas a pé = 歩いて行きます (sem で); sozinho = 一人で行きます (sem と).",
  },
  "mnn7-nuance-mou-mada": {
    prompt: "Alguém pergunta 「もう昼ごはんを食べましたか。」 Como você responde “Não, ainda não”?",
    optionExplanations: [
      "いいえ、まだです significa “Não, ainda não” (indica que você ainda pretende almoçar).",
      "食べませんでした dá a ideia de que você pulou a refeição de vez, em vez de “ainda não”.",
    ],
    askHint: "もう V-ましたか → Sim: はい、もう V-ました · Ainda não: いいえ、まだです.",
  },
  "mnn8-nuance-kirei-neg": {
    prompt: "Qual frase usa corretamente きれい (“limpo / bonito”) antes de um substantivo e na negativa?",
    optionExplanations: [
      "きれい é um adjetivo な apesar de terminar em い: きれいな公園, negativa きれいじゃありません.",
      "Tanto きれい quanto 静か são adjetivos な — levam な antes de substantivos e じゃありません na negativa.",
    ],
    askHint: "Adjetivos な famosos que terminam em い: きれい (bonito/limpo), ゆうめい (famoso), きらい (não gostar).",
  },
  "mnn9-nuance-ga-suki": {
    prompt: "Qual partícula marca aquilo que você entende ou de que gosta (“Entendo bem hiragana”)?",
    optionExplanations: [
      "わかります, あります, 好きです e 上手です marcam todos o seu objeto com が (não を).",
      "わかります é estativo/intransitivo e exige が, nunca を.",
    ],
    askHint: "Conjunto com が da L9: が わかります · が あります · が 好きです · が 上手です.",
  },
  "mnn11-nuance-counter-order": {
    prompt: "Onde o contador (“três maçãs”) se posiciona naturalmente em uma frase em japonês?",
    optionExplanations: [
      "Contadores ficam diretamente antes do verbo, SEM partícula depois do contador.",
      "Não acrescente um segundo を depois do contador 三つ.",
    ],
    askHint: "Objeto を + Contador + Verbo (りんごを三つ買いました).",
  },
  "mnn13-nuance-purpose-ni": {
    prompt: "Qual frase significa “Vou a Quioto para ver templos”?",
    optionExplanations: [
      "Use a raiz de V-ます (見) + に + 行きます para expressar a finalidade de ir a algum lugar.",
      "Anexe に à raiz de ます (見に行きます), nunca à forma de dicionário.",
    ],
    askHint: "Finalidade de deslocamento: Local へ [raiz de V-ます / Substantivo de ação] に 行きます・来ます・帰ります.",
  },
  "mnn15-nuance-shirimasen": {
    prompt: "Alguém pergunta 「田中さんの電話番号を知っていますか。」 Como você responde “Não, não sei”?",
    optionExplanations: [
      "知っています é especial: sua negativa é sempre 知りません (nunca 知っていません!).",
      "知っていません é agramatical em japonês — diga sempre 知りません.",
    ],
    askHint: "Afirmativa: 知っています; Negativa: 知りません.",
  },
  "mnn17-nuance-made-madeni": {
    prompt: "Qual partícula expressa um prazo final (“Por favor, entregue o relatório até sexta-feira”)?",
    optionExplanations: [
      "までに marca um prazo limite (“até sexta-feira”) para concluir uma ação pontual.",
      "まで significa “continuamente até” (ex.: 5時まで働きます), não prazo de entrega.",
    ],
    askHint: "Continuamente até = まで; prazo limite até = までに.",
  },
  "mnn19-nuance-narimasu": {
    prompt: "Como se diz “Ficou quente aos poucos”?",
    optionExplanations: [
      "Adjetivos い perdem o い e recebem くなります antes de なります.",
      "に é usado para adjetivos な e substantivos (静かになります), enquanto adjetivos い levam く.",
    ],
    askHint: "Adj. い → くなります; Adj. な / Substantivo → になります.",
  },
  "mnn21-nuance-event-de": {
    prompt: "“Na semana que vem haverá um grande festival em Quioto.” Qual partícula de lugar marca o local de um evento?",
    optionExplanations: [
      "Quando あります significa que um evento/show/reunião vai ACONTECER, o local leva で (não に).",
      "に serve para objetos físicos estáticos (京都にお寺があります); eventos que acontecem levam で.",
    ],
    askHint: "Objeto estático existe → Local に あります; Evento acontece → Local で あります.",
  },
  "mnn22-nuance-modifier-ga": {
    prompt: "Qual frase usa corretamente o sujeito DENTRO de uma oração modificadora de substantivo (“o bolo que minha mãe fez”)?",
    optionExplanations: [
      "Dentro de uma oração modificadora de substantivo, o sujeito leva が (nunca は).",
      "は marca o tópico principal da frase (これは); troque para が dentro da oração modificadora.",
    ],
    askHint: "Regra: nunca use は dentro de uma oração modificadora antes de um substantivo — use が!",
  },
  "mnn01-nuance-1": {
    prompt: "Você acabou de dizer que é estudante e agora quer acrescentar que Tanaka também é estudante. Qual frase é natural?",
    optionExplanations: [
      "も substitui completamente は quando o mesmo predicado vale para outro sujeito.",
      "は e も não podem aparecer juntos; も ocupa o lugar de は.",
      "の indica posse/vínculo, então isso significa “o estudante do Tanaka”, e não “Tanaka também é estudante”.",
    ],
    askHint: "A partícula de tópico は é sempre substituída — nunca combinada — por も.",
  },
  "mnn02-nuance-1": {
    prompt: "Você está segurando um caderno na mão e quer dizer “Este caderno é meu”. Qual opção está correta?",
    optionExplanations: [
      "これ é um pronome isolado e não pode vir diretamente antes de um substantivo.",
      "この modifica um substantivo perto de quem fala, e わたしのです significa “é meu”.",
      "その aponta para um objeto perto do ouvinte, não na mão de quem fala.",
    ],
    askHint: "Isolados: これ・それ・あれ. Antes de substantivo: この・その・あの + N.",
  },
  "mnn03-nuance-1": {
    prompt: "Você conhece um novo cliente de negócios e quer perguntar educadamente em qual empresa ele trabalha. Qual frase é mais adequada?",
    optionExplanations: [
      "Gramaticalmente possível, mas どこ soa direto/informal demais e pode parecer que você está pedindo o endereço físico.",
      "だれ pergunta “quem” (uma pessoa), não uma empresa ou organização.",
      "どちら é o equivalente polido de どこ e é o padrão para perguntar a empresa, escola ou país de alguém.",
    ],
    askHint: "Use こちら・そちら・あちら・どちら sempre que falar educadamente sobre lugares, direções ou afiliações.",
  },
  "mnn04-nuance-1": {
    prompt: "Você quer dizer “Estudei às 9 horas ontem”. Qual frase usa as partículas de tempo corretamente?",
    optionExplanations: [
      "Horários específicos levam に (九時に), enquanto palavras relativas como きのう nunca levam に.",
      "Expressões relativas de tempo (今日, きのう, あした, 毎日) não levam に.",
      "で não é usado para marcar um horário específico de uma ação; use に.",
    ],
    askHint: "Regra: horários/datas numéricas específicas (七時, 三月) → に; palavras relativas (きのう, 毎日) → sem に.",
  },
  "mnn05-nuance-1": {
    prompt: "Você quer dizer “Vou a pé sozinho até a estação”. Qual frase emprega as partículas corretamente?",
    optionExplanations: [
      "Nem 一人で (sozinho) nem 歩いて (a pé) levam um と ou で extra.",
      "Use 一人で (sem と) e 歩いて (sem で), mais へ para o destino 駅.",
      "で marca o meio de transporte, não o destino de 行きます; use 駅へ.",
    ],
    askHint: "Duas exceções famosas da L5: 一人で (não 一人と) e 歩いて (não 歩いてで).",
  },
  "mnn07-nuance-1": {
    prompt: "Você quer contar a um amigo “Ganhei este relógio do meu pai”. Qual verbo expressa a direção correta?",
    optionExplanations: [
      "あげました significa “dei para”, então essa frase diz que você deu o relógio ao seu pai.",
      "もらいました significa “recebi / ganhei de”, com quem deu marcado por に (ou から).",
      "貸しました significa “emprestei para”, então essa frase diz que você emprestou o relógio ao seu pai.",
    ],
    askHint: "Dar para fora: あげます / 貸します / 教えます. Receber para si: もらいます / 借ります / 習います.",
  },
  "mnn08-nuance-1": {
    prompt: "Você quer dizer “Meu quarto não é muito limpo”. Atenção a como きれい se conjuga!",
    optionExplanations: [
      "Mesmo terminando em い, きれい é um adjetivo な e não pode receber 〜くないです.",
      "とても é usado em frases afirmativas; com negativas, combine com あまり.",
      "きれい é um adjetivo な (negativa きれいじゃありません) e combina naturalmente com あまり.",
    ],
    askHint: "Adjetivos な famosos que terminam em い: きれい (limpo/bonito) e 有名 (ゆうめい, famoso).",
  },
  "mnn09-nuance-1": {
    prompt: "Você quer dizer “Entendo um pouco de japonês”. Qual frase está gramaticalmente correta?",
    optionExplanations: [
      "わかります exige a partícula が (não を) para aquilo que se entende.",
      "わかります, あります, 好き e 上手 marcam todos o seu objeto com が.",
      "ぜんぜん (“nada / de jeito nenhum”) precisa sempre acompanhar um verbo na negativa (わかりません).",
    ],
    askHint: "Escala de grau: よく (bem) > だいたい (em geral) > 少し (um pouco) > あまり〜ない > ぜんぜん〜ない.",
  },
  "mnn11-nuance-1": {
    prompt: "Você quer dizer “Comprei três maçãs”. Qual frase posiciona o contador corretamente?",
    optionExplanations: [
      "Quantificadores e contadores vêm logo antes do verbo, sem partícula depois deles.",
      "Nunca adicione um segundo を depois do contador.",
      "枚 (まい) conta objetos finos e planos como papel ou camisas — não frutas redondas.",
    ],
    askHint: "Ordem padrão: [Objeto] を [Contador] [Verbo].",
  },
  "mnn12-nuance-1": {
    prompt: "Você quer dizer “O trem é mais rápido que o ônibus”. Qual frase mantém a comparação na direção certa?",
    optionExplanations: [
      "Isso inverte a comparação e significa “O ônibus é mais rápido que o trem”.",
      "より marca o termo comparado (“do que o ônibus”) e のほうが marca a opção mais rápida (“o trem”).",
      "いちばん é usado para superlativos entre 3 ou mais itens, não combinado com より.",
    ],
    askHint: "Pense em より como “em comparação com / do que” e em のほうが como “é o mais…”.",
  },
  "mnn13-nuance-1": {
    prompt: "Está uma tarde quente e você quer dizer “Quero beber água gelada”. Qual frase é natural?",
    optionExplanations: [
      "ほしい exige が (não を) e expressa querer um substantivo, não realizar uma ação.",
      "〜たい liga-se à raiz de ます (飲み), nunca à forma de dicionário (飲む).",
      "Use raiz de V-ます + たいです (飲みたいです); o objeto pode levar が ou を.",
    ],
    askHint: "Querer um objeto → N が ほしいです. Querer fazer uma ação → raiz de V-ます + たいです.",
  },
  "mnn14-nuance-1": {
    prompt: "Você vê um colega sofrendo com uma bagagem pesada e quer se oferecer para carregá-la. O que você deve dizer?",
    optionExplanations: [
      "〜てください pede para o próprio ouvinte segurar ou carregar a bagagem.",
      "V-ましょうか (“Posso… / Quer que eu…?”) é a forma natural de oferecer ajuda.",
      "〜ています apenas afirma que você está segurando ou tem bagagem no momento.",
    ],
    askHint: "Pedir ajuda: 〜てください. Oferecer ajuda: 〜ましょうか.",
  },
  "mnn16-nuance-1": {
    prompt: "Você quer dizer “Este parque é tranquilo e espaçoso”. Atenção a como o adjetivo な 静か se conecta a 広い!",
    optionExplanations: [
      "〜くて é exclusivo para adjetivos い; adjetivos な nunca levam くて.",
      "Adjetivos な e substantivos conectam-se à oração seguinte com で (静かで).",
      "な liga um adjetivo な diretamente a um substantivo (静かな公園), não a outro adjetivo.",
    ],
    askHint: "Regra de encadeamento: adj. い → くて (広くて明るい) · adj. な / substantivo → で (静かできれい).",
  },
  "mnn17-nuance-1": {
    prompt: "Você quer dizer a um visitante “Não precisa tirar os sapatos” (é opcional, não proibido). Qual frase está certa?",
    optionExplanations: [
      "〜てはいけません significa “você não pode / é proibido tirar os sapatos” (proibição estrita).",
      "〜なければなりません significa “você tem que tirar os sapatos” (obrigação).",
      "〜なくてもいいです remove a obrigação (“não precisa”).",
    ],
    askHint: "Ter que: 〜なければなりません · Não precisar: 〜なくてもいいです · Ser proibido: 〜てはいけません.",
  },
  "mnn18-nuance-1": {
    prompt: "Você quer dizer “Antes de ir para o Japão, estudei kanji”. Qual frase usa 〜まえに corretamente?",
    optionExplanations: [
      "Nunca use a forma た antes de まえに — o tempo passado vai apenas no verbo final.",
      "Use sempre a forma de dicionário (行く) antes de まえに, mesmo quando a oração principal está no passado.",
      "A forma polida ます não pode se ligar a まえに; converta para a forma de dicionário primeiro.",
    ],
    askHint: "Regra: [V-辞書形 / N の] + まえに, independentemente de a frase toda estar no presente ou no passado.",
  },
  "mnn19-nuance-1": {
    prompt: "Você quer contar a um colega de trabalho simplesmente que foi a Quioto na semana passada. Qual frase é natural?",
    optionExplanations: [
      "〜たことがあります expressa experiência geral de vida (“já fui alguma vez”), então combiná-lo com um momento recente e específico como 先週 soa artificial.",
      "Forma de dicionário + ことがあります significa “há vezes em que vou”, não uma viagem passada.",
      "O passado simples (〜ました) relata um evento passado específico com tempo concreto como 先週.",
    ],
    askHint: "Use 〜ました para eventos passados específicos; reserve 〜たことがあります para experiências gerais de vida.",
  },
  "mnn20-nuance-1": {
    prompt: "Você está conversando informalmente com um amigo próximo e quer perguntar “Este café está quente?”. Qual é a forma simples natural?",
    optionExplanations: [
      "Em perguntas informais na forma simples, adjetivos い apenas omitem ですか e usam entonação ascendente.",
      "だ nunca se liga a adjetivos い, e terminar com か soa brusco ou artificial em conversas amigáveis.",
      "Gramaticalmente correta, mas está no estilo polido (です/ます) em vez da forma simples informal.",
    ],
    askHint: "Forma simples para adjetivos い: basta tirar です (nunca adicione だ!).",
  },
  "mnn21-nuance-1": {
    prompt: "Você quer buscar concordância de um amigo: “Aquela estação é conveniente, não é?”. Qual frase usa でしょう？ corretamente?",
    optionExplanations: [
      "Nunca mantenha だ antes de でしょう — diferente de と思います, でしょう liga-se direto ao radical.",
      "Omita だ em adjetivos な e substantivos antes de でしょう？ (便利でしょう？, 雨でしょう？).",
      "Nunca junte です e でしょう na mesma expressão.",
    ],
    askHint: "Contraste: 便利だと思います (mantém だ) vs. 便利でしょう？ (omite だ).",
  },
  "mnn22-nuance-1": {
    prompt: "Você quer dizer “Este é o bolo que minha mãe fez”. Qual oração modificadora de substantivo está gramaticalmente correta?",
    optionExplanations: [
      "は não pode marcar o sujeito dentro de uma oração modificadora — substitua は por が.",
      "Formas polidas ます/ました não podem modificar diretamente um substantivo; use a forma simples (作った).",
      "Dentro de uma oração modificadora de substantivo, o sujeito leva が (nunca は) e o verbo fica na forma simples (作った).",
    ],
    askHint: "Duas regras de ouro para orações modificadoras: (1) forma simples antes do substantivo, (2) が (não は) para o sujeito interno.",
  },
  "notes-jp-nuance-definitely": {
    prompt: "Seu amigo pergunta se você vai passar na prova para a qual estudou bastante. Qual palavra significa “com certeza / pode apostar (forte expectativa)”?",
    optionExplanations: [
      "きっと expressa forte convicção ou previsão sobre um resultado.",
      "ぜひ significa “com todo prazer / sem falta” e combina com pedidos, desejos ou convites.",
    ],
    askHint: "ぜひ = forte desejo/convite; きっと = alta probabilidade/convicção; もちろん = claro (óbvio).",
  },
  "notes-jp-nuance-agemasu": {
    prompt: "Você quer se oferecer educadamente para carregar a bolsa pesada do seu professor. Qual forma evita soar condescendente?",
    optionExplanations: [
      "〜てあげます pode soar condescendente (“estou lhe fazendo um favor”) ao falar com superiores.",
      "Oferecer diretamente com 〜ましょうか (ou a forma humilde お持ちしましょうか) é educado e atencioso.",
    ],
    askHint: "Use 〜てあげます principalmente com amigos próximos, crianças, animais de estimação ou descrições em terceira pessoa.",
  },
  "mnn23-nuance-to-tara": {
    prompt: "Para descrever o funcionamento automático de uma máquina (“Ao apertar este botão, sai o troco”):",
    optionExplanations: [
      "〜と expressa um resultado 100% automático e inevitável (máquinas, direções, estações do ano).",
      "〜と não pode ser seguido de ordens, pedidos ou vontade pessoal.",
    ],
    askHint: "Nunca coloque 〜ください / 〜ましょう / 〜たい logo após o と condicional — use たら no lugar.",
  },
  "mnn15-nuance-tehaikenai": {
    prompt: "Qual frase significa “Você pode tirar fotos aqui”?",
    optionExplanations: [
      "〜てもいいです concede permissão (“tudo bem mesmo se você…”).",
      "〜てはいけません indica proibição (“não é permitido / você não deve…”).",
    ],
    askHint: "Permissão = 〜てもいいです; Proibição = 〜てはいけません.",
  },
  "mnn10-nuance-arimasu-imasu": {
    prompt: "“Há um gato embaixo da mesa.” Qual verbo de existência é o correto?",
    optionExplanations: [
      "います é usado para seres vivos/animados (pessoas e animais).",
      "あります é usado para objetos inanimados, plantas e eventos.",
    ],
    askHint: "O local de existência estática leva sempre に (テーブルの下に).",
  },
  "mnn6-nuance-particles": {
    prompt: "“Estudo japonês na biblioteca.” Qual partícula de lugar marca o local de uma ação ativa?",
    optionExplanations: [
      "で marca o lugar onde uma ação acontece.",
      "に é usado para existência estática (あります・います) ou destino (行きます), não para locais de ação.",
    ],
    askHint: "Regra rápida: ação acontece em X → Xで; existe em / vai para X → Xに.",
  },

  // =========================================================================
  // MNN L1–L25 LISTENING (25 items)
  // =========================================================================

  "mnn25-listen-1": {
    askHint: "Preste atenção em 〜たら (se / quando) e 〜ても (mesmo que).",
    variants: [
      {
        question: "O que acontece se chover amanhã?",
        correctAnswer: "O evento não será cancelado porque acontece dentro da estação",
        distractors: [
          "O evento ao ar livre será adiado para o próximo domingo",
          "O evento será cancelado se chover de manhã",
          "Todos devem esperar do lado de fora da estação com guarda-chuvas",
        ],
        translation: "Mesmo que chova amanhã, como o evento é dentro da estação, não será cancelado.",
        note: "V-ても — mesmo que",
      },
      {
        question: "Quando o ouvinte deve enviar uma mensagem?",
        correctAnswer: "Logo depois de chegar ao aeroporto",
        distractors: [
          "Antes de embarcar no trem para o aeroporto",
          "Quando chegar ao hotel na manhã seguinte",
          "Apenas se o voo atrasar",
        ],
        translation: "Quando chegar ao aeroporto, por favor mande uma mensagem imediatamente, tá?",
        note: "V-たら — quando / assim que (condição concluída)",
      },
    ],
  },
  "mnn21-listen-1": {
    askHint: "Preste atenção na forma simples + と思います (opinião) e と言っていました (relatar o que alguém disse).",
    variants: [
      {
        question: "O que Sato disse?",
        correctAnswer: "Que vai começar um emprego novo no mês que vem",
        distractors: [
          "Que vai tirar um mês de férias na semana que vem",
          "Que começou um emprego novo no mês passado",
          "Que pretende pedir demissão no fim do ano",
        ],
        translation: "Sato estava dizendo que vai começar um trabalho novo a partir do mês que vem.",
        note: "普通形 + と言っていました — relatar o que alguém disse",
      },
      {
        question: "Qual é a opinião de quem fala sobre os ônibus da cidade?",
        correctAnswer: "Um pouco lentos, mas muito convenientes",
        distractors: [
          "Rápidos e baratos, porém difíceis de entender",
          "Lentos e inconvenientes demais para usar todos os dias",
          "Convenientes nos dias úteis, mas nunca circulam nos fins de semana",
        ],
        translation: "Os ônibus desta cidade são um pouco lentos, mas acho que são muito convenientes.",
        note: "普通形 + と思います — expressar uma opinião",
      },
    ],
  },
  "mnn01-listen-1": {
    askHint: "Preste atenção em N1 は N2 です / じゃありません (identidade) e N1 の N2 (vínculo com empresa ou escola).",
    variants: [
      {
        question: "Quem está falando?",
        correctAnswer: "Mike Miller, funcionário da IMC",
        distractors: [
          "Mike Miller, estudante da Universidade IMC",
          "Um gerente da IMC apresentando Mike Miller",
          "Um ex-funcionário da IMC que trabalha em um banco",
        ],
        translation: "Prazer em conhecê-lo(a). Eu sou Mike Miller. Sou funcionário da IMC. Muito prazer.",
        note: "N1 の N2 — liga uma empresa ou escola a uma pessoa (IMCの社員)",
      },
      {
        question: "Qual é a profissão de Yamada?",
        correctAnswer: "Professor na Universidade Sakura",
        distractors: [
          "Bancário no Banco Sakura",
          "Estudante da Universidade Sakura",
          "Tanto bancário quanto professor universitário",
        ],
        translation: "O Sr. Yamada é bancário? Não, não é bancário. É professor da Universidade Sakura.",
        note: "N じゃありません — forma negativa polida de です",
      },
    ],
  },
  "mnn02-listen-1": {
    askHint: "Preste atenção em これ/それ/あれ (isto/isso/aquilo), N1 の N2 (assunto ou dono) e いいえ、ちがいます.",
    variants: [
      {
        question: "O que é o objeto e de quem ele é?",
        correctAnswer: "Um dicionário de japonês pertencente ao Sr. Miller",
        distractors: [
          "Uma revista de inglês pertencente ao Sr. Miller",
          "Um dicionário de japonês pertencente a quem fala",
          "Um livro didático de japonês pertencente ao ouvinte",
        ],
        translation: "Com licença, o que é isso? Isto é um dicionário de japonês. É do Sr. Miller.",
        note: "Pessoa のです — omite o substantivo repetido (“é o [dicionário] do Sr. Miller”)",
      },
      {
        question: "De quem é o guarda-chuva?",
        correctAnswer: "Do Sr. Yamada",
        distractors: [
          "Da primeira pessoa que fala",
          "Da segunda pessoa que fala",
          "Nem do Sr. Yamada nem de quem fala",
        ],
        translation: "Esse guarda-chuva é seu? Não, não é. Não é meu guarda-chuva. É do Sr. Yamada.",
        note: "ちがいます — forma polida de dizer “Não, não é isso / está errado”",
      },
    ],
  },
  "mnn03-listen-1": {
    askHint: "Preste atenção em あちら (direção polida), números de andares (〜階), どこの (origem) e preços (〜円).",
    variants: [
      {
        question: "Onde fica o banheiro?",
        correctAnswer: "Por ali, no terceiro andar",
        distractors: [
          "Bem aqui, no primeiro andar",
          "Por ali, no segundo andar",
          "No subsolo, ao lado do elevador",
        ],
        translation: "Com licença, onde fica o banheiro? O banheiro fica por ali. É no terceiro andar.",
        note: "あちら — equivalente polido de あそこ; note que 三階 se lê さんがい",
      },
      {
        question: "De onde é o vinho e quanto ele custa?",
        correctAnswer: "França; 3.800 ienes",
        distractors: [
          "Itália; 3.800 ienes",
          "França; 3.080 ienes",
          "França; 8.300 ienes",
        ],
        translation: "De onde é este vinho? É um vinho francês. Custa 3.800 ienes.",
        note: "どこの N — pergunta o país de origem ou fabricante de um item",
      },
    ],
  },
  "mnn04-listen-1": {
    askHint: "Preste atenção em 〜から〜まで (de… até…), dias da semana e passado negativo 〜ませんでした.",
    variants: [
      {
        question: "Quando o banco fica aberto?",
        correctAnswer: "De segunda a sexta, das 9h às 15h",
        distractors: [
          "Todos os dias, das 9h às 17h",
          "Sábados e domingos, das 9h às 15h",
          "Dias úteis, das 15h às 21h",
        ],
        translation: "Este banco funciona das 9h da manhã às 15h da tarde. Aos sábados e domingos é fechado.",
        note: "N1 から N2 まで — marca horários de início e término",
      },
      {
        question: "O que aconteceu ontem à noite?",
        correctAnswer: "Quem fala não estudou ontem à noite",
        distractors: [
          "Quem fala estudou das 22h às 23h ontem à noite",
          "Quem fala estudou até meia-noite ontem à noite",
          "Quem fala nunca estuda à noite",
        ],
        translation: "Estudo todas as noites das 22h às 23h. Ontem à noite não estudei.",
        note: "V-ませんでした — passado negativo polido",
      },
    ],
  },
  "mnn05-listen-1": {
    askHint: "Preste atenção em destino へ, transporte で, companhia と e datas (〜月〜日).",
    variants: [
      {
        question: "Como e com quem a pessoa foi a Quioto?",
        correctAnswer: "De Shinkansen com um amigo, no domingo passado",
        distractors: [
          "Sozinha de trem comum no domingo passado",
          "De Shinkansen com a família no próximo domingo",
          "De ônibus com um amigo ontem",
        ],
        translation: "No domingo passado, fui a Quioto de Shinkansen com um amigo.",
        note: "Pessoa と + Veículo で + Local へ 行きます",
      },
      {
        question: "Quando e como Yamada vai voltar ao seu país?",
        correctAnswer: "No dia 5 do mês que vem, de avião",
        distractors: [
          "No dia 5 deste mês, de navio",
          "No dia 15 do mês que vem, de avião",
          "Na sexta-feira da semana que vem, de Shinkansen",
        ],
        translation: "Quando o Sr. Yamada volta para o país dele? Volta de avião no dia 5 do mês que vem.",
        note: "五日 (いつか) — datas do calendário levam に antes do verbo",
      },
    ],
  },
  "mnn06-listen-1": {
    askHint: "Preste atenção em V-ませんか (convite), V-ましょう (vamos), Local で Objeto を V e それから.",
    variants: [
      {
        question: "O que os interlocutores decidem fazer?",
        correctAnswer: "Almoçar juntos no restaurante da estação",
        distractors: [
          "Pular o almoço e se encontrar na estação mais tarde",
          "Jantar juntos em uma cafeteria perto de casa",
          "Comprar marmitas na estação e comer no escritório",
        ],
        translation: "Vamos almoçar juntos? Sim, ótima ideia. Vamos comer no restaurante da estação.",
        note: "V-ませんか (convite educado) → V-ましょう (aceitar / “vamos”)",
      },
      {
        question: "O que quem fala fez ontem?",
        correctAnswer: "Comprou sapatos em uma loja de departamentos e depois tomou café em uma cafeteria",
        distractors: [
          "Comprou café em uma loja de departamentos e depois foi a uma loja de sapatos",
          "Tomou café em casa e depois trabalhou em uma loja de departamentos",
          "Procurou sapatos em uma loja de departamentos, mas não comprou nada",
        ],
        translation: "Ontem comprei sapatos na loja de departamentos. Depois disso, tomei café em uma cafeteria.",
        note: "Local で Objeto を V — で indica onde a ação ocorre",
      },
    ],
  },
  "mnn07-listen-1": {
    askHint: "Preste atenção em もらいます (receber), あげます (dar), Ferramenta で e もう〜ましたか / まだです.",
    variants: [
      {
        question: "Como a pessoa conseguiu as flores?",
        correctAnswer: "Ganhou de um amigo no aniversário",
        distractors: [
          "Deu para um amigo no aniversário",
          "Comprou em uma floricultura hoje de manhã",
          "Ganhou da mãe na semana passada",
        ],
        translation: "Que flores bonitas! Sim, ganhei de um amigo no meu aniversário.",
        note: "Pessoa に/から もらいます — receber algo de alguém",
      },
      {
        question: "A pessoa já terminou o relatório?",
        correctAnswer: "Ainda não; vai escrevê-lo agora no computador",
        distractors: [
          "Sim, já escreveu à mão",
          "Ainda não; já o enviou por e-mail",
          "Sim, escreveu no computador ontem",
        ],
        translation: "Já escreveu o relatório? Não, ainda não. Vou escrevê-lo agora no computador.",
        note: "いいえ、まだです — “Não, ainda não”; パソコンで — usando o computador",
      },
    ],
  },
  "mnn08-listen-1": {
    askHint: "Preste atenção em adjetivos い, adjetivos な, とても (muito), あまり + negativa (não muito) e 〜が、〜 (mas).",
    variants: [
      {
        question: "Como quem fala se sente sobre a vida no Japão?",
        correctAnswer: "É corrida todos os dias, mas muito divertida",
        distractors: [
          "É tranquila e nada corrida",
          "É corrida e não muito divertida",
          "É entediante, embora o trabalho seja fácil",
        ],
        translation: "Como está a vida no Japão? Todos os dias são corridos, mas é muito divertida.",
        note: "S1 が、S2 — conecta duas ideias contrastantes (“…mas…”)",
      },
      {
        question: "Como Nara é descrita?",
        correctAnswer: "Antiga e muito silenciosa, não muito movimentada",
        distractors: [
          "Moderna, movimentada e muito barulhenta",
          "Antiga e muito movimentada todas as noites",
          "Pequena, nova e não muito silenciosa",
        ],
        translation: "Como é a cidade de Nara? É uma cidade antiga. É muito tranquila, mas não é muito movimentada.",
        note: "どんな N — “que tipo de N?”; あまり + negativa — “não muito”",
      },
    ],
  },
  "mnn09-listen-1": {
    askHint: "Preste atenção em N が あります・わかります・好きです, advérbios de grau (よく・あまり) e 〜から (porque).",
    variants: [
      {
        question: "Por que a pessoa não vai junto hoje?",
        correctAnswer: "Porque tem compromissos/afazeres hoje",
        distractors: [
          "Porque não tem dinheiro suficiente hoje",
          "Porque não gosta de sair com colegas de trabalho",
          "Porque já foi mais cedo hoje de manhã",
        ],
        translation: "Como tenho compromissos hoje, não vou junto. Desculpe.",
        note: "Motivo から、Resultado — apresenta um motivo claro (“como / porque”)",
      },
      {
        question: "O quanto Karina consegue ler dos sistemas de escrita japoneses?",
        correctAnswer: "Entende bem hiragana e katakana, mas não muito kanji",
        distractors: [
          "Entende bem kanji, mas não consegue ler katakana",
          "Não entende nada de hiragana, katakana ou kanji",
          "Entende perfeitamente todos os três sistemas",
        ],
        translation: "Karina, você entende kanji? Entendo bem hiragana e katakana, mas não entendo muito kanji.",
        note: "N が わかります — entender exige が, não を",
      },
    ],
  },
  "mnn10-listen-1": {
    askHint: "Preste atenção em あります (inanimados) vs. います (pessoas/animais), palavras de posição e N1 や N2 など.",
    variants: [
      {
        question: "Quem está na sala de reuniões?",
        correctAnswer: "Tanto o Sr. Miller quanto o Sr. Yamada",
        distractors: [
          "Apenas o Sr. Miller está na sala de reuniões",
          "O Sr. Yamada está lá, mas o Sr. Miller já saiu",
          "Nenhum dos dois está na sala de reuniões",
        ],
        translation: "Com licença, onde está o Sr. Miller? O Sr. Miller está na sala de reuniões. O Sr. Yamada também está.",
        note: "Pessoa は Local に います — informa onde uma pessoa conhecida está",
      },
      {
        question: "O que há dentro da caixa?",
        correctAnswer: "Coisas como fotos antigas e cartas, mas não há dinheiro",
        distractors: [
          "Fotos antigas, cartas e algum dinheiro",
          "Apenas uma carta antiga e nada mais",
          "Nada — a caixa está completamente vazia",
        ],
        translation: "Dentro da caixa há coisas como fotos antigas e cartas. Mas não há dinheiro.",
        note: "N1 や N2 など — lista exemplos representativos (“coisas como A e B”)",
      },
    ],
  },
  "mnn11-listen-1": {
    askHint: "Preste atenção nos contadores nativos (ひとつ・ふたつ…), 全部で (no total), どのくらい (quanto tempo) e かかります.",
    variants: [
      {
        question: "O que o cliente pediu e qual foi o total?",
        correctAnswer: "Quatro maçãs e duas tangerinas, totalizando 600 ienes",
        distractors: [
          "Duas maçãs e quatro tangerinas, totalizando 600 ienes",
          "Quatro maçãs e duas tangerinas, totalizando 800 ienes",
          "Seis maçãs no total, custando 400 ienes",
        ],
        translation: "Quatro maçãs e duas tangerinas, por favor. Pois não, no total dá 600 ienes.",
        note: "四つ (よっつ) / 二つ (ふたつ) — contadores vêm logo após o objeto + を",
      },
      {
        question: "Quanto tempo leva o trajeto até o trabalho?",
        correctAnswer: "Cerca de 40 minutos de trem",
        distractors: [
          "Cerca de 14 minutos de trem",
          "Cerca de 40 minutos a pé",
          "Cerca de 4 horas de Shinkansen",
        ],
        translation: "Quanto tempo leva de trem de casa até a empresa? Leva cerca de 40 minutos.",
        note: "どのくらいかかりますか — pergunta duração ou custo (“quanto tempo / quanto custa?”)",
      },
    ],
  },
  "mnn12-listen-1": {
    askHint: "Preste atenção nos adjetivos no passado (〜かったです / 〜でした) e nas comparações entre dois itens (どちらが / のほうが).",
    variants: [
      {
        question: "Como foi a festa de ontem?",
        correctAnswer: "Muito animada, e a comida também estava deliciosa",
        distractors: [
          "Tranquila e pequena, embora a comida estivesse deliciosa",
          "Muito animada, mas a comida não estava muito boa",
          "Foi cancelada por causa do tempo",
        ],
        translation: "Como foi a festa de ontem? Foi muito animada. A comida também estava deliciosa.",
        note: "Passado de adj. な: 〜でした · Passado de adj. い: 〜かったです",
      },
      {
        question: "Qual esporte a pessoa acha mais interessante?",
        correctAnswer: "Futebol, embora goste de ambos",
        distractors: [
          "Tênis, porque não gosta de futebol",
          "Os dois igualmente — não consegue escolher um",
          "Nem tênis nem futebol",
        ],
        translation: "Entre tênis e futebol, qual é mais interessante? Gosto dos dois, mas futebol é mais interessante.",
        note: "A と B と どちらが〜 / B のほうが〜 — comparar duas opções",
      },
    ],
  },
  "mnn13-listen-1": {
    askHint: "Preste atenção em Local へ raiz de V-ます に 行きます (finalidade), N が ほしいです e V-たいです.",
    variants: [
      {
        question: "Por que a pessoa vai a Kobe neste fim de semana?",
        correctAnswer: "Para comer comida indiana",
        distractors: [
          "Para comprar temperos indianos em um mercado",
          "Para visitar um amigo que mora na Índia",
          "Para fazer uma aula de culinária em Kobe",
        ],
        translation: "Aonde você vai neste fim de semana? Vou a Kobe comer comida indiana.",
        note: "Local へ raiz de V-ます に 行きます — indica o objetivo da ida",
      },
      {
        question: "O que a pessoa mais quer agora?",
        correctAnswer: "Uma câmera nova para poder tirar muitas fotos em Quioto",
        distractors: [
          "Uma viagem a Quioto para comprar uma câmera antiga",
          "Álbuns de fotos de Quioto de um amigo",
          "Um celular novo para mandar fotos aos amigos em Quioto",
        ],
        translation: "O que você mais quer agora? Quero uma câmera nova. E quero tirar muitas fotos em Quioto.",
        note: "N が ほしいです (querer algo) · raiz de V-ます + たいです (querer fazer)",
      },
    ],
  },
  "mnn14-listen-1": {
    askHint: "Preste atenção em V-ましょうか (oferecer ajuda), V-てください (pedido educado) e V-ています (ação em andamento).",
    variants: [
      {
        question: "O que a primeira pessoa oferece fazer?",
        correctAnswer: "Carregar a bagagem grande do ouvinte",
        distractors: [
          "Pedir para o ouvinte carregar uma bagagem grande",
          "Comprar uma mala maior juntos",
          "Verificar se a bagagem está pesada",
        ],
        translation: "Que bagagem grande! Posso carregá-la para você? Obrigado, por favor.",
        note: "V-ましょうか — oferece educadamente fazer algo pelo ouvinte",
      },
      {
        question: "O que o Sr. Miller está fazendo agora?",
        correctAnswer: "Fazendo uma ligação telefônica na sala de reuniões",
        distractors: [
          "Esperando uma ligação na sua mesa",
          "Terminou uma reunião na sala de reuniões",
          "Escrevendo um relatório na sala de reuniões",
        ],
        translation: "O que o Sr. Miller está fazendo agora? Está telefonando na sala de reuniões.",
        note: "V-ています — descreve uma ação em andamento no momento",
      },
    ],
  },
  "mnn15-listen-1": {
    askHint: "Preste atenção em V-てもいいですか (pedir permissão), V-ています (estados contínuos como 住んでいます) e 知りません.",
    variants: [
      {
        question: "O que a primeira pessoa pergunta e qual é a resposta?",
        correctAnswer: "Pergunta se pode levar o catálogo; o atendente diz que sim",
        distractors: [
          "Pede o catálogo emprestado; o atendente diz que não é permitido",
          "Pergunta o preço do catálogo; o atendente dá um desconto",
          "Oferece dar um catálogo ao atendente; o atendente recusa",
        ],
        translation: "Com licença, posso levar este catálogo? Sim, pode. Fique à vontade.",
        note: "V-てもいいですか — pedir permissão educadamente (“Posso…?”)",
      },
      {
        question: "O que a pessoa sabe sobre Yamada?",
        correctAnswer: "Não sabe o endereço exato, apenas que Yamada mora em Osaka",
        distractors: [
          "Sabe o endereço completo de Yamada em Tóquio",
          "Sabe que Yamada morava em Osaka, mas se mudou",
          "Não conhece Yamada de jeito nenhum",
        ],
        translation: "Você sabe o endereço do Sr. Yamada? Não, não sei. Mas ele mora em Osaka.",
        note: "知っています (saber) passa na negativa para 知りません (nunca 知っていません)",
      },
    ],
  },
  "mnn16-listen-1": {
    askHint: "Preste atenção em ações encadeadas (V1-て、V2-て、V3 / 〜てから) e adjetivos encadeados (〜くて / 〜で).",
    variants: [
      {
        question: "Em que ordem a pessoa faz sua rotina noturna?",
        correctAnswer: "Chega em casa, toma banho, janta e depois assiste a um pouco de TV",
        distractors: [
          "Janta primeiro, assiste à TV e depois toma banho",
          "Assiste à TV no trabalho, volta para casa e pula o jantar",
          "Toma banho de manhã antes de tomar café da manhã",
        ],
        translation: "Todas as noites, depois de chegar em casa, o que você faz? Tomo banho, janto e assisto a um pouco de TV.",
        note: "V1-てから、V2 — “depois de fazer V1”; V-て、V-て — lista ações em ordem cronológica",
      },
      {
        question: "Como Nara é descrita?",
        correctAnswer: "Silenciosa e bonita, com muitos templos",
        distractors: [
          "Movimentada e moderna, com bem poucos templos",
          "Silenciosa e bonita, mas longe demais para visitar",
          "Grande e barulhenta, com muitas lojas de departamentos",
        ],
        translation: "Como é a cidade de Nara? É uma cidade tranquila e bonita. Tem muitos templos e é muito boa.",
        note: "Adj. な + で (静かで) · Adj. い → くて (多くて) para conectar descrições",
      },
    ],
  },
  "mnn17-listen-1": {
    askHint: "Preste atenção em V-ないでください (por favor não), V-なければなりません (ter que), V-なくてもいいです (não precisar) e までに (até).",
    variants: [
      {
        question: "O que o médico diz ao paciente?",
        correctAnswer: "Não tome banho hoje e você precisa tomar este remédio",
        distractors: [
          "Tome um banho quente hoje e não precisa tomar remédio",
          "Não tome este remédio hoje porque você está com febre",
          "Você precisa tomar banho antes de tomar o remédio",
        ],
        translation: "Como você está com febre, por favor não tome banho hoje. E você precisa tomar este remédio.",
        note: "V-ないでください (por favor não faça) · V-なければなりません (ter que fazer)",
      },
      {
        question: "Qual é o prazo do relatório?",
        correctAnswer: "Até sexta-feira — não precisa entregar amanhã",
        distractors: [
          "Precisa ser entregue até amanhã de manhã",
          "Não precisa ser entregue de forma alguma",
          "Precisa ser entregue todos os dias até sexta-feira",
        ],
        translation: "Preciso entregar o relatório até amanhã? Não, não precisa entregar amanhã. Por favor, entregue até sexta-feira.",
        note: "Tempo までに — prazo final (“até”); V-なくてもいいです — “não precisar”",
      },
    ],
  },
  "mnn18-listen-1": {
    askHint: "Preste atenção em V-辞書形 + ことができます (saber/poder fazer) e V-辞書形 + まえに (antes de fazer).",
    variants: [
      {
        question: "O que o Sr. Miller sabe fazer?",
        correctAnswer: "Sabe tocar piano, embora não seja muito bom em cantar",
        distractors: [
          "Sabe cantar muito bem, mas não sabe tocar piano de jeito nenhum",
          "Sabe tocar piano e violão profissionalmente",
          "Parou de tocar piano porque prefere cantar",
        ],
        translation: "O Sr. Miller sabe tocar piano, mas não é muito bom cantando.",
        note: "V-辞書形 + ことができます — habilidade (“saber / poder fazer”)",
      },
      {
        question: "O que a pessoa sempre faz antes de dormir?",
        correctAnswer: "Escreve em seu diário por cerca de 30 minutos",
        distractors: [
          "Lê o jornal por 30 minutos depois de acordar",
          "Estuda gramática japonesa por três horas toda noite",
          "Liga para um amigo por meia hora depois de se deitar",
        ],
        translation: "Antes de dormir, sempre escrevo no meu diário por cerca de trinta minutos.",
        note: "V-辞書形 + まえに — antes de fazer V",
      },
    ],
  },
  "mnn19-listen-1": {
    askHint: "Preste atenção em 〜たことがあります (já ter vivido uma experiência) e 〜たり、〜たりします (fazer coisas como A e B).",
    variants: [
      {
        question: "Qual experiência a pessoa já teve?",
        correctAnswer: "Já foi a uma fonte termal japonesa (onsen), mas ainda não escalou o Monte Fuji",
        distractors: [
          "Já escalou o Monte Fuji duas vezes, mas nunca foi a uma fonte termal",
          "Foi a um onsen e escalou o Monte Fuji no inverno passado",
          "Nenhuma das duas — planeja experimentar ambas na primeira viagem ao Japão",
        ],
        translation: "Já entrei em uma fonte termal japonesa, mas ainda não escalei o Monte Fuji.",
        note: "V-たことがあります / ありません — experiência de vida",
      },
      {
        question: "Como a pessoa passa os dias de folga?",
        correctAnswer: "Fazendo coisas como arrumar o quarto e ver filmes com amigos",
        distractors: [
          "Fazendo hora extra no escritório e estudando sozinha em casa",
          "Apenas limpando a casa o dia todo sem sair",
          "Viajando de trem para Quioto todo fim de semana",
        ],
        translation: "Nos dias de folga, arrumo o quarto, assisto a filmes com amigos e coisas assim.",
        note: "V1-たり、V2-たりします — listar ações representativas",
      },
    ],
  },
  "mnn20-listen-1": {
    askHint: "Ouça com atenção as perguntas e respostas informais na forma simples (普通形) entre amigos próximos.",
    variants: [
      {
        question: "Quais são os planos da segunda pessoa para amanhã?",
        correctAnswer: "Vai para Quioto, mas volta até o fim da tarde",
        distractors: [
          "Vai pernoitar em Quioto até a semana que vem",
          "Decidiu não ir a Quioto porque está ocupada",
          "Vai partir para Quioto à tarde em vez de manhã",
        ],
        translation: "Ei, você vai para Quioto amanhã? — Aham, vou sim. Mas no fim da tarde já volto.",
        note: "Forma simples informal: 行きます → 行く, はい → うん",
      },
      {
        question: "O que a segunda pessoa achou da festa de ontem?",
        correctAnswer: "Foi muito divertida e a comida também estava deliciosa",
        distractors: [
          "Foi chata, embora a comida estivesse razoável",
          "Não pôde ir porque teve que trabalhar até tarde",
          "A comida não estava muito boa, mesmo com convidados simpáticos",
        ],
        translation: "Como foi a festa de ontem? — Foi super divertida! A comida também estava ótima.",
        note: "Passado simples: でした → だった; adj. い perde です (楽しかった)",
      },
    ],
  },
  "mnn22-listen-1": {
    askHint: "Preste atenção nas orações na forma simples que modificam substantivos logo antes deles (母が作ったケーキ, 眼鏡をかけている人).",
    variants: [
      {
        question: "Quem fez o bolo?",
        correctAnswer: "A mãe de quem fala",
        distractors: [
          "Uma padaria famosa perto da estação",
          "Quem fala fez o bolo para o aniversário da mãe",
          "O ouvinte trouxe o bolo de presente",
        ],
        translation: "Este é um bolo que minha mãe fez. Está muito gostoso, então por favor coma.",
        note: "母が作った + ケーキ — oração simples modificando um substantivo (sujeito leva が)",
      },
      {
        question: "Como o Sr. Miller é identificado?",
        correctAnswer: "É o professor de inglês que está usando óculos ali",
        distractors: [
          "É a pessoa tirando os óculos perto da porta",
          "É o professor de japonês segurando um livro didático",
          "É um estudante procurando seus óculos perdidos",
        ],
        translation: "A pessoa usando óculos ali é o Sr. Miller, o professor de inglês.",
        note: "眼鏡をかけている + 人 — estado em andamento modificando um substantivo",
      },
    ],
  },
  "mnn23-listen-1": {
    askHint: "Preste atenção em V-辞書形 + と (direções / resultados automáticos) e V-た/V-辞書形 + とき (quando).",
    variants: [
      {
        question: "Onde ficam os correios?",
        correctAnswer: "À esquerda, depois de seguir reto e virar à direita na segunda esquina",
        distractors: [
          "À direita, logo antes da primeira esquina",
          "Sempre reto, em frente ao segundo semáforo",
          "À esquerda, depois de virar à esquerda na segunda esquina",
        ],
        translation: "Seguindo reto por esta rua e virando à direita na segunda esquina, há uma agência dos correios à esquerda.",
        note: "V-辞書形 + と — padrão clássico para dar direções",
      },
      {
        question: "Quando a pessoa encontrou o amigo da universidade?",
        correctAnswer: "No aeroporto, depois de chegar ao Japão",
        distractors: [
          "No seu país de origem, logo antes de embarcar no voo",
          "Na universidade, uma semana depois de chegar ao Japão",
          "No aeroporto, ao voltar do Japão para casa",
        ],
        translation: "Quando vim para o Japão, encontrei um amigo da universidade no aeroporto.",
        note: "来たとき (passado) — depois de chegar ao Japão",
      },
    ],
  },
  "mnn24-listen-1": {
    askHint: "Preste atenção na direção dos favores: 〜てくれました (alguém gentilmente fez para mim) vs. 〜てもらいました (tive alguém fazendo para mim).",
    variants: [
      {
        question: "O que aconteceu ontem?",
        correctAnswer: "Yamada gentilmente levou quem fala de carro até a estação por causa da chuva forte",
        distractors: [
          "Quem fala levou Yamada de carro até a estação na chuva",
          "Yamada emprestou um guarda-chuva a quem fala na estação",
          "Ambos foram a pé até a estação porque o carro de Yamada quebrou",
        ],
        translation: "Como ontem a chuva estava forte, o Sr. Yamada gentilmente me levou de carro até a estação.",
        note: "山田さんが〜てくれました — gratidão quando alguém age em seu favor",
      },
      {
        question: "Como a pessoa lidou com a mudança no mês passado?",
        correctAnswer: "Teve ajuda de amigos da universidade para carregar suas coisas",
        distractors: [
          "Ajudou um amigo da universidade a carregar caixas para um apartamento novo",
          "Contratou uma transportadora porque os amigos estavam ocupados",
          "Carregou todos os móveis sozinha sem avisar ninguém",
        ],
        translation: "Quando me mudei no mês passado, amigos da universidade carregaram minhas coisas para mim.",
        note: "Pessoa に V-てもらいました — receber um favor (quem fala como sujeito)",
      },
    ],
  },
};
