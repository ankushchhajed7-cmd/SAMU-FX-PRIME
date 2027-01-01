# STATE — SAMU FX PRIME

## v1.2.0 — 📈 बड़ी चाल page + "मैंने लिया / नहीं लिया" (1 Jan 2027, user)
- User: "समूह एपेक्स में ये नया पेज बना देना, नया ऑप्शन बना देना, देखते हैं उसको एक बार।" (इससे पहले plan: doc "AT Trading Algo से SAMU FX PRIME के आइडिया", tab "PRIME 2.0 का plan")
- नीचे की पट्टी में **📈 बड़ी चाल** (`s-bc`), 🥇 Gold की जगह। Gold Killer और AI Gold के दोनों link **और** page में सबसे ऊपर गए, काम वही।
- **नया: बड़ी चाल** — gold (4H Bollinger दिशा + 1H 20 candle का सिरा टूटा, target $20, SL नहीं, 4H पलटे तो EXIT) और BTC (target = SL = 2 ATR, सिर्फ़ जाँच)। **अभी वाला: 3 Color** — SAMU 3 Color v1.05 के 15m signal (BTC, gold), TP1 / SL / पीली।
- हर signal पर **✓ मैंने लिया / ✕ नहीं लिया** (दोबारा दबाने पर हटता)। Phone में (`bcliya`) + Firebase `sfp/badi/liya` (मना करे तो सिर्फ़ phone, page पर लिखा)। नीचे तुलना table: सब signal और सिर्फ़ मेरे लिए हुए।
- खुले trade पर देर की बात: भाव target की दूरी का 1/3 से ज़्यादा चल चुका हो तो "पीछे मत भागिए", target छू चुका तो "अब मत लीजिए" (user की 1 Jan 8 PM वाली दिक्कत)। 1/3 की हद अंदाज़े से, Lab में जाँची नहीं।
- हिसाब Lab repo का GitHub Action (`live/badi-chaal/`, branch `badi-chaal-data`), शुरू 1 Jan 2027 7:30 PM IST। App सिर्फ़ पढ़ता है, **कोई order नहीं**।
- Code: `src/badichaal.js` (pure), app.js `BC` हिस्सा। Tests +11 (कुल 299 pass)। Headless Chrome 412 / 360px: page, seg, निशान, reload के बाद याद, Firebase लिखना, सारे 7 tab, Gold Killer app में।
- पक्का नहीं: user के Firebase नियम `sfp/` लिखने देते हैं या नहीं (न दें तो phone में ही)। GitHub schedule देर करता है, इसलिए यह page तुरंत entry के लिए नहीं।
- आगे (user की हाँ पर): आवाज़ वाला alert, MT5 button, TradingView indicator "SAMU PRIME v1.00"।

## v1.1.24 — 🎙 बोलो: Exness chart पर छूकर order (30 Dec 2026, user)
- User: "अगर मैं मेरे हाथों से कहीं पे टच करूँ और वहाँ पे ऑप्शन आए कि यहाँ पे आपको क्या करना है, बाय लिमिट लगाना है या सेल लिमिट या स्टॉप या मार्केट ऑर्डर, और उस पर मैं क्लिक करूँ तो सेम ऑर्डर इमीडिएट प्लेस हो जाना चाहिए … फिर उसका एनालिसिस भी दे, बोलने का ऑप्शन भी रहने देना।"
- **📈 Exness chart पर एक उंगली का साफ़ tap** (10px से कम हिलना, 450 ms से कम; scroll / खींचना / दो उंगली (zoom) / double tap = कुछ नहीं) → छुए भाव पर पीली dashed line + popup: भाव (− / + से 5m ATR का ~5% कदम), "बाज़ार से ऊपर / नीचे", ✕।
- **सिर्फ़ सही types:** ask से ऊपर = SELL LIMIT, BUY STOP; bid से नीचे = BUY LIMIT, SELL STOP; हमेशा BUY MARKET, SELL MARKET (spread के बीच / भाव न मिले = सिर्फ़ MARKET)। हर type पर app की राय ✅ / ⚠ / ❌ (वही council `judge`, 90 sec cache) + "🧠 app: BUY 78%"।
- **Type दबाना = order** (अलग ✓ नहीं): वही `checkOrder` (block हो तो toast, order नहीं), वही `putAll` → `/personalfx/orders` (बोलने वाले ✓ के साथ साझा)। DEMO default; REAL चुना हो तो लाल + `window.confirm`, "नहीं" = कुछ नहीं जाता। said = "छूकर: …", `live` नहीं भेजा (EA भाव नहीं खिसकाता), SL/TP/lot नहीं (PERSONAL FX संभालता)। भेजने पर popup + line बंद, नीचे sheet में status।
- TradingView widget पर tap नहीं पकड़ा जा सकता (उनका iframe) — वहाँ popup नहीं। बोलकर / ⌨ order पहले जैसा।
- Code: `voicechart.js` pxAt / tapTypes / tapStep (pure), `exchart.js` `ov.tap` line + svg पर data-hi/lo/top/ph/pw/w/h, `voicepage.js` openTap / drawPop / tapPick / putAll, CSS `.vopop`, `.extap`। Tests: voicechart +4 (कुल 288 pass); jsdom page 67/67 (scroll, दो उंगली, ऊपर / नीचे types, +, SELL LIMIT body, MARKET, ✕, REAL मना, TV, बोलना)।
- पक्का नहीं: असली phone पर tap का अहसास, असली DEMO order।

## v1.1.23 — 🎙 बोलो: mic + chart एक नज़र में (30 Dec 2026, user)
- User (photo, v1.1.22 पर Gemini ने "48 814 pe buy stop lagana" सही सुना → BUY STOP 48814): "स्टार्ट में इतने स्क्रीन में ट्रेडिंग का चार्ट और बोलो का क्वेश्चन दिखना चाहिए, एक ही नज़र में पूरा दिखना चाहिए"।
- ऊपर पतली mic line: pair chips + 🎯 Gemini / 🎤 Chrome + हिं / En + 🔊 + ⌨ एक ही scroll line में, mic button 50px, एक line में "सुना: …"। उदाहरण / note हटे, लिखने का box ⌨ से खुलता।
- Chart उसके ठीक नीचे: switch (📈 Exness | TV) + EMA / RSI / S/R / Trend chips एक पतली line में, chart की ऊँचाई = screen में mic के नीचे से नीचे की nav तक (`fit()`, resize पर दोबारा, कम से कम 260px)।
- बोलने के बाद order card + जाँच + राय + ✓ नीचे से **sheet** में (nav के ऊपर, 62% तक, ✕ से बंद)। पिछले order chart के नीचे।
- काम / नियम नहीं बदले। Tests: voicechart.test.mjs +1, कुल 284 pass; jsdom page 47/47 (क्रम mic → chart → order, ⌨, sheet, ✕)।
- पक्का नहीं: असली phone पर सही ऊँचाई (यहाँ browser नहीं, jsdom में layout नहीं बनता)।

## v1.1.22 — 🎙 बोलो: Exness | TradingView chart, बोलकर chart command, 🎯 Gemini आवाज़, mic के अंक ठीक (30 Dec 2026, user)
- User: "हाँ, दोनों बनाओ" (Exness chart + बोलकर line / indicator) + "एक्सनेस का भी बना देना और ट्रेडिंग व्यू का भी रहने देना" + "सिलेक्ट करने का ऑप्शन दे देना" + video ("8:40 ₹800 se limit laga dena" BTC पर "? LIMIT 8.00" ❌) + "वॉइस रेट ऐप ... जैसे वॉइस की क्वालिटी एकदम इम्प्रूव की थी, वैसी भी सेम क्वालिटी ... सेल लिमिट बोला तो सेल लिमिट लगना चाहिए, बाय लिमिट ... सेल स्टॉप ... बाय स्टॉप ... मार्केट ऑर्डर"।
- **Chart:** 🎙 page पर switch **📈 Exness | TradingView** (default Exness, याद रहता है)। Exness = VPS Data Feed EA (Chart 1 वाला `/feed`), live हर 3 sec, candles हर मिनट / नई candle पर, − / + zoom, feed बंद हो तो साफ़ वजह। `exSvg` में `ov` (EMA lines, S/R dashed, trend line, RSI panel, clipPath) — `ov` न हो तो Chart 1 बिल्कुल पहले जैसा (test)। TradingView: studies / interval setting से (EMA + RSI default), "📺 TV app" link।
- **बोलकर chart command** (`src/voicechart.js`, pure): "support resistance लगाओ / हटाओ", "trend line लगाओ", "EMA 50 लगाओ", "EMA 50 हटाओ", "RSI हटाओ", "सब हटाओ", "Exness / TradingView chart", "15 मिनट का चार्ट" (Hindi / Hinglish / English)। Chips से भी (EMA, RSI, S/R, Trend, TV के 1m/5m/15m/1H)। S/R = पिछली 150 candle के swing high / low के झुंड (0.35 ATR), ऊपर 2 R नीचे 2 S; trend line = आख़िरी 2 swing low (ऊँचे) / high (नीचे) — गणित से। TradingView पर line माँगी तो Exness खुलता है और बताता है; TV में EMA की लंबाई नहीं बदलती (बताता है)। EMA max 3। **Chart command कभी order नहीं:** किसी भी अंदाज़े में BUY / SELL + type हो तो order वाला रास्ता, नहीं तो chart command।
- **🎯 Gemini आवाज़ (VOICE RATE जैसी):** app में Gemini key हो तो default — आवाज़ record (echo / noise कम), चुप होते ही 1.3 sec में या 10 sec / दोबारा दबाने पर रुकती, Gemini (ai.js `aiVoice`, models / busy retry पुराने `ask` वाले) को आवाज़ + अभी के भाव (Exness feed: gold, BTC, oil, चुना pair) + pair; जवाब JSON (`voiceText`) → वही parser + जाँच + आपका ✓। "🎯 सुना: …" दिखता। Gemini fail (quota आदि) = साफ़ message, "Chrome mic" chip से बोलें। Chrome mic: अब 5 अंदाज़े (VOICE RATE जैसा)।
- **अंक ठीक (video):** ₹ / $ / रुपये हटते; "8:40" → 840; "48 800" → 48800; "48 हज़ार 800", पूरी Hindi गिनती 0–99 + सौ / हज़ार ("पैंतीस सौ बासठ" = 3562); "लगा दो / हटा दो / कर दो" का "दो" अब 2 नहीं (पहले bug: "3562 पे sell limit लगा दो" = भाव 2)। भाव = LIMIT / STOP के ठीक पहले वाला अंक ("₹800 se limit" = 800), नहीं तो बाद वाला। बाज़ार से 3% दूर हो तो पास का पूरा भाव (800 → 48,800, जोड़ 48 + 800) = **अंदाज़ा: "हाँ, 48800" दबाए बिना ✓ बंद**। Gemini ने भाव पूरा किया (सुने अंकों में पूरा भाव नहीं) तब भी "हाँ" चाहिए। पास का भाव न बने तो ❌ ही रहता।
- **सिर्फ़ "limit" / "stop" (BUY / SELL नहीं):** बाज़ार से नीचे LIMIT = BUY, ऊपर = SELL; STOP उल्टा — "(BUY / SELL अंदाज़ा)" + ⚠ line। बोला हुआ side कभी नहीं बदलता।
- **हर spelling:** SELL (sell / sale / cell / sel / सेल / सैल / बेचो), BUY (buy / by / bye / बाय / बाई / बॉय / खरीदो), LIMIT (limit / limited / लिमिट / लिमट / लिमिड / लिमिटेड), STOP (stop / स्टॉप / स्टाप / स्टोप), MARKET (market / मार्केट / मार्किट / "market order")। Test: हर side × हर type × 4 वाक्य = 600+ जाँच, order body हमेशा SELLLIMIT / BUYLIMIT / SELLSTOP / BUYSTOP / BUYMARKET / SELLMARKET।
- Tests: voice.test.mjs (21), voicechart.test.mjs (6) — कुल 283 pass। jsdom page (नकली feed, mic, MediaRecorder, Gemini): 42/42 — Exness chart + EMA + RSI, बोलकर S/R / trend / EMA 50 / RSI हटाओ / सब हटाओ, कोई order नहीं गया, TV switch + studies + 15 मिनट, TV पर line = Exness, video वाला वाक्य = SELL LIMIT 48,800 + "हाँ" के बाद ✓, Gemini BUY STOP 48,900, Gemini का पूरा किया भाव = "हाँ", Gemini fail message। पूरा app.js jsdom में खुला।
- **पक्का नहीं:** असली phone का mic / Gemini (key की quota), असली VPS feed पर chart, TradingView widget के अंदर indicator की लंबाई।

## v1.1.21 — 🎙 बोलो: TradingView chart बड़ा (30 Dec 2026, user)
- User (photo, नीली line): "Blue line wala area remove karna charts bada show hoga..ema aur rsi rahene dena"।
- 🎙 page के chart की बाईं drawing tools पट्टी बंद (`hide_side_toolbar: true`), chart के नीचे वाला note (अपना login / paid indicator) हटाया। "chart खुल रहा है…" अब chart के पीछे, जगह नहीं लेता। Chart की ऊँचाई screen के हिसाब से 440–640px (पहले 380px), card की padding कम। EMA + RSI वैसे ही। Order वाला हिस्सा नहीं बदला।
- Tests: voice.test.mjs +1, कुल 269 pass।

## v1.1.20 — 🎙 बोलो: बोलकर MT5 order (30 Dec 2026, user)
- User: "मैं जिस point पे बोलूं वहां order लगना चाहिए MT5 में, voice से" + "ऑर्डर लगाने का डिसीजन सही है या गलत ... 1, 2, 4, 5 सेकंड अपना एनालिसिस ... डिसीजन मेरा रहेगा फाइनल" + "उसी पेज पे लाइव ट्रेडिंग व्यू" + "हाँ, बनाओ" + "सेल लिमिट, बाय लिमिट या मार्केट ऑर्डर ... बाय स्टॉप, इस तरह से बोलना है ... पर्सनल इफेक्ट्स में ऑलरेडी इनबिल्ड है" (SL / TP ज़रूरी नहीं)।
- नीचे 7वाँ tab **🎙 बोलो** (`s-vo`)। Files: `src/voice.js` (pure: समझना, जाँच, राय, order body), `src/voicepage.js` (page)। Nav अब 7 हिस्से (font 10.5px)।
- **Mic:** Chrome का SpeechRecognition (मुफ़्त, internet चाहिए), हिंदी / English mic switch, 4 अंदाज़े में से सबसे पूरा। कोई Gemini / AI नहीं। Mic न हो (APK / दूसरा browser) तो लिखने का box + ▶ समझो।
- **समझना:** symbol (gold / गोल्ड / सोना, oil / ऑयल / तेल, BTC / बिटकॉइन, यूरो डॉलर जैसे forex), BUY / SELL, LIMIT / STOP / MARKET, भाव (Devanagari अंक, "पॉइंट", 3,562 वाला comma), SL / TP / lot (वैकल्पिक)। Pair न बोलें = ऊपर चुना (🥇 / 🛢 / ₿)। "और" से 2 order (buy limit + sell limit) एक ही batch में — EA दोनों pending रखता है। Type न बोला = भाव से अंदाज़ा (लिखा "type अंदाज़ा")। STOP LIMIT = साफ़ मना (EA नहीं लेता)।
- **पढ़कर दिखाना:** बड़े अक्षर "SELL LIMIT XAUUSD 3562.00", 🔊 पढ़कर सुनाना (बंद कर सकते), ✎ से सुधार।
- **जाँच (❌ = order नहीं जाता):** LIMIT / STOP सही तरफ़ (Exness feed के bid / ask से, नहीं तो app का भाव और लिखा), भाव 3% से दूर = ❌ (गलत सुना), 1% = ⚠, बोला SL / TP सही तरफ़, भाव न मिले तो LIMIT / STOP नहीं।
- **App की राय (सिर्फ़ सलाह):** वही council (5 ग्रुप) जो ANALYSIS चलाता — ✅ साथ / ⚠ कमज़ोर / ❌ उल्टा + ग्रुप ▲▼, ATR (5m) में दूरी, पिछले ~1 घंटे का high / low, news / spread। LIMIT उल्टी दिशा में हो तो सिर्फ़ ⚠ (भरने के लिए भाव पहले उधर जाना ही है)। कोई record / paper नहीं बनता।
- **भेजना:** सिर्फ़ ✓ MT5 में लगाओ पर। पुराना रास्ता `/personalfx/orders` (src "SAMU FX PRIME 🎙", strat "VOICE", `live` नहीं भेजते ताकि EA भाव न खिसकाए, exp 0 = EA का AppPendingExpiryMin 60)। Account = पहला online DEMO; REAL सिर्फ़ Settings में चुना हो, लाल button + दोबारा पूछना। 2 मिनट पुराना = भाव फिर जाँचकर दोबारा दबाना। EA का हाल card पर + पिछले 20 order।
- **PERSONAL FX में कोई बदलाव नहीं (user का चुनाव):** EA app का SL / TP / lot नहीं पढ़ता — बोला हुआ SL / TP / lot सिर्फ़ record में; lot, lock, trail चालू Strategy के नियम से। Strategy 9 चुनी हो तो EA ये order SKIP करता है। LIMIT / STOP 60 मिनट में न भरे तो EA हटाता। उसी pair पर नया app pending (दूसरे batch का) पुराना pending हटाता है (EA का पुराना नियम)।
- **Chart:** TradingView widget (5m, RSI + EMA, pair बदल सकते) + "📺 TradingView app में" link। अपना TradingView login / MILLIONAIRE NEXUS (paid) app के अंदर नहीं आ सकता — page पर लिखा, उपाय phone का split screen।
- जाँच: tests/voice.test.mjs (12) — कुल 268 pass। jsdom: नकली mic → SELL LIMIT 3562 → जाँच → राय ⚠ → ✓ → order body (live नहीं) → "MT5 पर लगा"; buy limit ऊपर = ❌ + button बंद; ✎ से BUY STOP = ✅; 2 order एक batch; REAL = लाल + confirm; REAL चुना न हो = कुछ नहीं जाता (20/20)। पूरा app.js jsdom में खुला, 🎙 tab चला।
- **पक्का नहीं:** असली Android Chrome का mic Hindi अंक कैसे लिखता है (ज़्यादातर अंक में; "पैंतीस सौ बासठ" जैसे लंबे शब्द नहीं समझता — ✎ से ठीक करें); असली VPS पर DEMO order। APK में mic शायद न चले।

## v1.1.19 — 🥇 Gold से वापस आने का बटन (30 Dec 2026, user)
- User (screenshot): "गोल्ड ऑप्शन में जाने के बाद बैक आने के लिए बटन नहीं है ... अभी डायरेक्ट ऐप से बाहर निकलना पड़ता है"।
- वजह: 🥇 Gold tab के "Gold Killer खोलो" / "AI Gold खोलो" साधारण link थे, पूरा app उसी window में SAMUSIGNAL-AI के page पर चला जाता था, SAMU FX PRIME में लौटने का रास्ता नहीं।
- अब: दोनों link (`data-inapp`) app के अंदर पूरी स्क्रीन पर खुलते हैं (iframe, `#inapp`), ऊपर **← वापस** बटन + नाम। वापस = Gold tab पर ही लौटें। Phone का back भी वापस लाता है (`history.pushState`, `popstate`)। बंद करने पर iframe हटा दिया जाता है (पीछे कुछ नहीं चलता; दोबारा खोलने पर नया load)।
- Gold Killer / AI Gold का code और काम नहीं बदला (SAMUSIGNAL-AI repo नहीं छुआ)। उसमें frame रोकने वाला कुछ नहीं (जाँचा)।
- जाँच (jsdom): link → overlay + iframe + history state; ← वापस → बंद, history साफ़; phone back → बंद; AI Gold भी। Tests: version.test.mjs +1, कुल 256 pass।
- पक्का नहीं: असली phone पर Gold Killer की आवाज़ / notification iframe के अंदर (same site होने से चलनी चाहिए)।

## v1.1.18 — 💧 स्क्रीन बंद में net रुके तो भी जाँच न छूटे (30 Dec 2026, user)
- User (screenshot): "फ़ोन बंद होने पर ये एरर आ रहा है, बाइनेंस तक नहीं पहुंचा। तो इसका प्रॉब्लम सॉल्व कर सकते हैं क्या देखना।"
- वजह (code): AUTO की जाँच में Binance की एक call भी न मिले (2 पते, 5 sec) तो पूरी जाँच "Binance तक नहीं पहुँचे" पर रुक जाती और वही card अगली candle की जाँच तक (~4 मिनट) दिखता रहता, स्क्रीन चालू करने के बाद भी। संदेश "ANALYSIS दबाएँ" कहता था, जबकि AUTO चालू था। स्क्रीन बंद में phone (Android battery / data saver) थोड़ी देर internet रोक देता है, या Wi-Fi ↔ mobile data बदलता है, तब fetch तुरंत fail होता है।
- अब (`orderflowpage.js`): (1) **6 Binance पते** (data-api.binance.vision, api, api1–api4.binance.com), timeout 6 sec, एक call 14 sec से ज़्यादा नहीं। (2) जाँच fail हो तो **2:00 (entry की हद) तक रुक-रुक कर फिर कोशिश** (2, 3, 5, 8, 10 sec, `retryGap`)। Net वापस आए (`online`) या स्क्रीन चालू हो तो इंतज़ार छोड़कर तुरंत (`nap`)। Card पर "🔄 फिर कोशिश कर रहे हैं (N)…"। (3) फिर भी न हो तो साफ़ संदेश: "10:20 AM वाली candle की जाँच नहीं हो पाई … स्क्रीन बंद थी, phone ने internet रोका होगा। 🤖 AUTO अगली candle पर अपने आप (10:26 AM)। कुछ दबाने की ज़रूरत नहीं" (`errText`)। (4) "पिछली जाँचें" में "⚠ जाँच छूटी · net बंद / जुड़ नहीं पाए / देर से जवाब · स्क्रीन बंद · N कोशिश" (`missWhy`) — phone पर असली वजह दिखेगी। (5) Live table: net रुके तो आख़िरी data दिखता रहता + "🔄 फिर जुड़ रहे हैं"; net / स्क्रीन लौटते ही तुरंत नया।
- हिसाब, नियम, tone, MT5, दूसरे page और laptop वाला हिस्सा नहीं बदला।
- जाँच (jsdom, नकली Binance): net 4.5 sec बंद → 2 कोशिश बाद सही जवाब (6 पते छुए); net आता ही नहीं → 2:00 से पहले साफ़ संदेश + record में "जाँच छूटी"; `online` / स्क्रीन चालू होते ही 0.3 sec में फिर कोशिश (2 sec का इंतज़ार छोड़कर)। Tests: orderflow.test.mjs +1 — कुल 255 pass।
- पक्का नहीं: phone अगर स्क्रीन बंद में पूरे 1 मिनट+ internet रोके तो कोई web app data नहीं ला सकता — तब उस candle की जाँच छूटेगी (record में दिखेगी)। उपाय phone की settings: Chrome battery "Unrestricted", Chrome का background data चालू, Data Saver बंद।

## v1.1.17 — 💧 स्क्रीन बंद में भी tone: TONE दबाते ही AUTO भी (29 Dec 2026, user)
- User: "टोन का ऑप्शन सिर्फ ऐप चालू है और मोबाइल की स्क्रीन बंद है तो भी जब भी मैच होगा तब मुझे ऑटो टोन मोबाइल पे सुनाई देना चाहिए।"
- पहले से था: AUTO + TONE दोनों चालू = v1.0.24 वाली चुप आवाज़, page स्क्रीन बंद में जागता रहता। कमी: सिर्फ़ TONE चालू हो तो जाँच चलती ही नहीं थी, और page पर यह पता नहीं चलता था।
- अब 💧 page पर **TONE चालू करते ही AUTO भी चालू** (`OFP.start()`)। TONE बंद करने से AUTO बंद नहीं होता। App खुलते ही AUTO बंद वाला नियम वही।
- बटनों के नीचे एक line (`#ofBg`, `bgLine`): हरी = स्क्रीन बंद में भी बजेगी · ⚠ AUTO बंद / TONE बंद / आवाज़ रुकी (tap करें)।
- जाँच (असली समय, Chrome में page छुपाकर, नकली Binance): 9.8 मिनट छुपे रहने पर भी TONE + AUTO में timer का सबसे बड़ा gap 1 सेकंड, दोनों candle की जाँच 1:01 पर, 302 tone note उसी पल लगे। सिर्फ़ AUTO (TONE बंद) में gap 60 सेकंड तक।
- पक्का नहीं: असली Android phone पर स्क्रीन बंद (यहाँ phone नहीं)। Phone का battery saver Chrome रोके तो Chrome की battery "Unrestricted"।

## v1.1.16 — 💧 बायर्स बाईं तरफ़, सेलर्स दाईं तरफ़ (29 Dec 2026, user)
- User (screenshot): "Bayers aur sellers ke position ulti ho gaya hai" → Order Flow की live पट्टी, 5 मिनट की table और heading: अब **बायर्स बाएँ (हरा), सेलर्स दाएँ (लाल)**।
- सिर्फ़ जगह बदली; हिसाब वही। जाँचा: उसी 9:45 PM candle का पहला मिनट Binance पर कुल 10.42, खरीद 7.18 (app 7.18 / 3.24); Binance के एक-एक सौदे से भी खरीद की गिनती मिलती है।

## v1.1.15 — 💧 न्यूज़ calendar न मिले तो ⚠, Analysis के 4 बटन एक line (29 Dec 2026)
- Live जाँच (असली Binance) में दिखा: calendar न मिलने पर भी न्यूज़ पर ✅ आता था → अब ⚠ "पता नहीं"।
- गोल करना: 69.6% अब "69%" दिखता है (पहले "70%" के साथ ❌)।
- Analysis page: TONE दूसरी line में चला गया था (v1.1.9 का 4 बटन एक line वाला नियम पुराने CSS से दब गया था) → फिर एक line।

## v1.1.14 — 💧 Order Flow · BTC 5m: नया page, ANALYSIS + AUTO + TONE, MT5 डेमो (29 Dec 2026, user)
- User (voice): "पहले BTC वाला बनाइए और ... एक नया ऑप्शन पेज जोड़ देना ... एनालिसिस का एक बटन ... ऑटो का एक बटन ... एक टोन का बटन" + "सपोर्ट के नीचे SL ... टीपी भी ट्रेल" + "$0.25 से $0.50" + "MT5 वाला बटन जोड़ देना ... डेमो अकाउंट" + "PERSONAL FX में स्ट्रैटेजी नंबर 9"।
- नीचे 6वाँ tab **💧 Order Flow** (`s-of`)। Files: `src/orderflow.js` (हिसाब, pure; Lab भी यही चलाता है), `src/orderflowui.js` (HTML), `src/orderflowpage.js` (चलाना)।
- **नियम:** 5m candle का पहला मिनट बंद होते ही 5 check: (1) एक तरफ़ 70%+ (2) 1H trend साथ (swing low ऊँचे / high नीचे) (3) वॉल्यूम ≥ 1.5 × पिछली 20 candle के पहले मिनट का औसत (4) अपने high / low के पास बंद 70%+ (5) सामने का level $50 से दूर। Safety: spread ≤ $10, news 30 मिनट। 5/5 = BUY / SELL, नहीं तो WAIT + कौन सा कम।
- **निकलना:** SL = support के नीचे ($0.50–$2.00), +$0.35 पर SL +$0.25 (पक्का), फिर $0.10 trail; candle बंद होने तक lock न लगे तो बंद।
- **ANALYSIS:** पहले मिनट में दबाओ = 1:00 पर जवाब; 1:00–2:00 = तुरंत; बाद में = WAIT (देर) + पहले मिनट में क्या था। **AUTO:** हर candle के 1:00 पर (app खुलते ही हमेशा बंद; screen-on और screen-बंद tone पुराने AUTO जैसे ही)। **TONE:** वही पुराना switch / आवाज़, BUY / SELL पर 1 मिनट।
- **Data:** Binance BTCUSDT spot, `data-api.binance.vision`, न मिले तो `api.binance.com`; phone की घड़ी Binance के समय से ठीक। Exness भाव / spread Data Feed चालू हो तो (नहीं तो $6.4)।
- **Record:** हर सिग्नल अपने आप पेपर में (`ofRec`), नतीजा Binance 1-second candles से; जाँचों का log `ofLog`; MT5 order `ofMt5`; CSV।
- **MT5:** सिर्फ़ बटन + confirm, सिर्फ़ DEMO खाता, 2:30 तक। Order `strat: OFLOW` + `sld`। PERSONAL FX v11.33+ न हो तो बटन बंद (पुराना EA इसे Strategy 7 का trade समझ लेता)।
- **Lab (research/orderflow-m5):** 2,613 सिग्नल: जीत 57–58%, औसत +$0.01–0.02 (±0.02), random दिशा जैसा। Page पर लिखा है। सिर्फ़ पेपर / डेमो।
- Tests: tests/orderflow.test.mjs (19) — कुल 251 pass। असली Chrome (नकली Binance / Firebase, घड़ी आगे करके): phone 360 / 412, laptop 1366: AUTO → BUY → tone → MT5 → लगा → बंद, पेपर नतीजा, WAIT, देर, पुराना EA, net बंद; कोई error / overflow नहीं।
- **बाकी:** laptop वाला council 5 ग्रुप वोट (v1.1.13 से pending); gold का order flow (असली लॉट data नहीं)।

## v1.1.13 — 🏛 5 ग्रुप वाला वोट, सिर्फ़ phone (29 Dec 2026, user)
- User: "जो एक ही भाव मापते या एक ही सिग्नल देते उनका एक ग्रुप बना के उसे एक ही एजेंट में डालो" → "हाँ, बनाओ" + "अब इसी ऐप में बनाना, लैपटॉप वर्जन में पेंडिंग रखना"।
- वजह (Lab v0.9.86/87, research/council-agents): पुराना 5 पक्का random से कमज़ोर (BTC −1.9/−1.5, gold −0.7/−1.8); Price Action–Volume 89%, PA–Order Flow 88%, Trend–Momentum 81% एक जैसा।
- 5 ग्रुप (council.js `GROUPS`, `extraSubs`, `groupVotes`): G1 अभी का दबाव (Price Action, Order Flow, Volume) · G2 चाल (Trend, Momentum, 5m EMA200) · G3 बड़ा timeframe (1H EMA200, 4H EMA50 ढलान) · G4 Level (Smart Money, कल का high/low टूटा) · G5 पीछा रोक (1 घंटे में 2 ATR+ चाल या Bollinger |%B|≥1 → उल्टा वोट)। ग्रुप वोट = 3 में से 2 (G3 दोनों, G4/G5 कोई एक) एक तरफ़, कोई उल्टा नहीं। पक्का = 5 में से 3+ ग्रुप साथ, कोई उल्टा नहीं (+ spread ठीक, बड़ी candle नहीं)। News / Risk सिर्फ़ रोक, Regime / Record सिर्फ़ जानकारी।
- `council({grp: true})` सिर्फ़ phone (`!desk()`); laptop पुराना 6 वोट (pending, user)। Phone पर 5 ग्रुप box (अंदर के agent ▲ ▼ •), गिनती 5 में से, कमज़ोर की वजह ग्रुप वाली।
- Lab में app का यही code 2 साल (feed जैसे 300 × 1H / 5m): पक्का BTC +0.7/−0.7, gold +2.0/+0.9 (random से फ़र्क़)। User का +$0.25/−$2 नियम: brake-even 88.9%, BTC 82–84% → अभी भी हर trade औसत घाटा।
- 1H candles 200 से कम हों तो G3 "कम" दिखाता, वोट नहीं।
- Tests: tests/groups.test.mjs (5), कुल 232 pass। jsdom: phone 5 ग्रुप + MT5 PUT ठीक; laptop 6 agent जैसा था।

## v1.1.12 — 📈 EMA Demo: $100 के paper खाते, VPS के बिना (29 Dec 2026, user)
- User: "VPS पे लगाने से अच्छा है आप ऐप में ऐसा कुछ सिस्टम बनाओ कि वहाँ पे आप लाइव डेमो चेक करो EMA का ... 1 महीना अपन उसका देखेंगे। $100 का अकाउंट" + "EMA का डेमो अब शुरू करो"।
- जगह: EA जाँच tab में ऊपर switch **📈 EMA Demo | 🕵 Investor ID** (नीचे के 5 tab वही)। Investor ID वाला पन्ना वैसा ही, बस switch के पीछे।
- हिसाब app नहीं करता: samu-backtest-lab का GitHub Action `ema-demo.yml` (`live/ema-demo/`) → branch `ema-demo-data` की `state.json` → app सिर्फ पढ़कर दिखाता है (`src/emademo.js`, pure)। Phone बंद हो तो भी चलता है। कोई key / token नहीं, कोई order नहीं।
- 5 खाते: रोज़ वाला (30m DEMA 5/13/50: US OIL, GOLD) · 4 घंटे वाला (EMA 9/21/50: US OIL, GOLD, BTC)। 0.01 lot, शुरू 29 Dec 1:30 PM IST।
- Card: balance, line, trade, जीत %, सबसे बड़ी गिरावट, खुला trade (SL / TP / अभी), सारे trade (IST)। खुले trade का नफ़ा MT5 Data Feed चालू हो तो Exness live bid से (हर 15 sec), नहीं तो GitHub के आख़िरी भाव से। File हर 2 मिनट (पन्ना खुला हो तभी)।
- चेतावनी: हिसाब 6 घंटे+ पुराना, भाव नहीं आया, पुराना trade बदला, नियम बदले। Net बंद = पिछला हिसाब + वजह।
- Tests: tests/emademo.test.mjs (10) — कुल 227 pass। असली Chrome में phone 412px + laptop 1366px: असली state + 1 महीने का नमूना, switch, group, trade list, net बंद, कोई error / overflow नहीं। Exness live bid वाला हिस्सा असली feed पर नहीं देखा।

## v1.1.11 — 📈 Chart नंबर 1 में Exness chart (28 Dec 2026, user)
- User: "एक्सनेस मेटाटेड पे जो चार्ट चल रहा है रियल चार्ट उसे लगा सकते हैं क्या? सेम वही चार्ट, ट्रेडिंग वाला नहीं, एक्सनेस वाला" + "गोल BTC तीनों चाहिए और 5 मिनट टाइम फ्रेम वाला" (US OIL, gold, BTC)।
- Exness का web terminal app के अंदर नहीं खुलता (login + दूसरे app में खुलने की रोक)। इसलिए: VPS के Exness MT5 पर पहले से चल रहा **SamuSignal Data Feed EA (v1.01)** Firebase `/feed/bars/5min/<SYM>` (250 band candles) + `/feed/live/<SYM>` (bann rahi candle, bid, ask, spread, हर LiveSec = 10 sec) भेजता है → app का अपना candle chart (`src/exchart.js`, SVG)। नया EA नहीं, EA में कोई बदलाव नहीं।
- Chart नंबर 1 के शीर्षक में switch **Exness | TradingView** (cfg.chart, default `ex`)। Exness हमेशा 5m (pair chip के हिसाब से USOIL / XAUUSD / BTCUSD / बाकी forex), TF chip TradingView के लिए।
- ऊपर: pair · 5m · bid (gold) · spread · "● live · N सेकंड पहले" (feed/meta.at) / "बाज़ार रुका" (आख़िरी tick 2 min+ पुराना) / "feed रुका" (meta 60 sec+); दूसरी line: 🏦 server · खाता (meta.acct → PERSONAL FX `/personalfx/accounts` का server, जैसे Exness-MT5Trial6) + आख़िरी (या छुई) candle का O H L C (IST)। Server में Exness न हो तो ⚠ चेतावनी।
- Chart: candles (हरी / लाल), bid line gold + label, ask dotted + label, दाएँ भाव, नीचे IST घंटे (दिन बदले तो तारीख़)। − / + = कम / ज़्यादा candle (24–240, याद रहता है `sfp_exN`), ungli से खिसकाओ = पीछे की candles, tap = उस candle का OHLC, "⟲ अभी" = वापस live। Bid / ask line सिर्फ़ live हिस्से पर।
- App हर 3 sec feed/live पढ़ता है (Analysis tab खुला और screen चालू हो तभी), नई candle बंद हो या 60 sec हो जाएँ तो bars दोबारा। Pair feed में नहीं = Pairs की पूरी line + 📋 copy (US30, USOIL समेत)। Feed बंद = साफ़ वजह, TradingView चुनने का रास्ता।
- सिर्फ़ देखने के लिए — कोई order, trade logic, फ़ैसला या EA नहीं बदला।
- Tests: tests/exchart.test.mjs (6) — कुल 217 pass। jsdom phone 412px + laptop 1366px (mock Exness feed): 70 / 120 candle, bid 58.724 / ask 58.738, + दबाने पर 53, TradingView ↔ Exness switch, gold पर बदलना, pair न हो / feed बंद के संदेश, कोई error नहीं। असली phone / live feed पर नहीं देखा (यहाँ browser नहीं)।

## v1.1.10 — नीचे के 5 tab पूरी चौड़ाई, पूरी app की जाँच (27 Dec 2026, user photo)
- User: "लास्ट वाली पट्टी ... आखिरी हिस्सा ब्लाइंड दिख रहा है ... सारे ऑप्शन एक ही लाइन में बराबर" → nav grid repeat(7) से repeat(5): Analysis · Screener · Gold · EA जाँच · और पूरी चौड़ाई में बराबर (phone + laptop)।
- "बाकी सारी चीज़ों को एक बार और लुक कर लेना" — जाँच:
  - अगली बड़ी news: सिर्फ़ समय लिखा था (photo में "MNI Chicago ... 8:15 pm" किसी और दिन की थी)। अब आज नहीं तो दिन भी: "कल 8:15 pm", "31 Dec 8:15 pm" (`dhm`, lock वाली line में भी)।
  - Rec 86% grey सही है (नियम 30+ order और 50%+ जीत)। अब 30 से कम पर गिनती दिखती है: "Rec 86% · 7/30", ताकि grey का कारण दिखे।
  - Trend line: TradingView के SuperTrend जैसा ही (flip पर हरी बिंदु, 3 candle हरा, फिर लाल) — photo में नियम से मेल, कोई बदलाव नहीं।
  - हटाए अभ्यास / Trades: nav में कोई link या बटन नहीं बचा; पुराना record "और" में CSV से।
- Tests: 211 pass (board.test.mjs v1.1.10)। jsdom phone + laptop: nav 5 tab, कोई error नहीं, MT5 PUT ठीक (sl 0)।

## v1.1.9 — 🔔 TONE ऊपर की line में, MT5 पट्टी Rose Gold, laptop पर chart और फ़ैसला एक line (27 Dec 2026, user)
- User: "टोन ... ऑन ऑफ का ऑप्शन एनालिसिस स्कैन ऑटो वाली लाइन में ऐड करना" → 4 बटन एक line: 🔍 ANALYSIS · 📡 SCAN · 🤖 AUTO · 🔔 TONE (`#toneTop`, data-tone)। नाम पूरे दिखें (photo में "AUTO ..." कटा था), font छोटा, लाइन टूट सकती है। फ़ैसले के नीचे और auto timer box वाला TONE बटन हटा (timer box में tone की आवाज़ बदलने वाला बटन रहा)। AUTO का समझाने वाला text छोटा।
- User: MT5 वाली हरी पट्टी BUY box में घुलती थी → 6 रंग का preview, user ने "4 Rose Gold" चुना: `.mt5big` Rose Gold चमकदार (ऊपर चमक), काले अक्षर। Phone और laptop Chief box दोनों।
- User (पुरानी laptop photo): chart नीचे खिसका, Chief AI box ऊपर से → laptop grid में chart (#tvBox) और Chief box (#deskChief) दोनों row 4 से शुरू, "Chart नंबर 1" शीर्षक row 3; पुरानी study row और बीच की खाली जगह हटी।
- Tests: board.test.mjs में v1.1.9 test। कुल 210 pass। jsdom phone + laptop ठीक।

## v1.1.8 — 📱 एक page पर पूरा फ़ैसला (27 Dec 2026, user का final plan, preview "एकदम परफेक्ट")
- User: "अभी इसे एकदम परफेक्ट फाइनल करना ... एक ही पेज पे सब डिसीजन होना चाहिए" — Analysis page, ऊपर से नीचे: TradingView chart → ANALYSIS · 📡 SCAN · 🤖 AUTO एक line में → SCAN के chip (▲ STRONG BULLISH हरे, ▼ STRONG BEARISH लाल, चुना pair ✓; chip छुएँ = उसी pair का पूरा ANALYSIS) → फ़ैसला (`decisionHtml`: ▼ SELL / ▲ BUY, type · भाव, पक्का/कमज़ोर · Score, SELL/राय नहीं/BUY पट्टी) → **सिर्फ़ एक बड़ा "MT5 पर भेजो"** (user: "मैंने लिया" और "छोड़ा" हटाओ, laptop Chief box से भी) → 🔔 TONE / AUTO → 10 agent (`gridHtml`: 6 वोट वाले छोटे box, एक line में 3, फ़ैसले वाले चमकते/blink; नीचे 4 रोक-जाँच, ठीक = हरा) → 📈 Trend line → "🗨 और देखें" में agent की बात, क्यों, पिछली जाँचें, record, CSV।
- 📈 Trend line (`src/trend.js`): SuperTrend (ATR 10, x3), closed 5m candles, app का अपना SVG chart (TradingView widget में अपना indicator नहीं लगता)। User की परिभाषा: trend जारी = लाल line; पलटते ही 3 candle हरी ("⚡ trend बदला"), फिर नई दिशा में लाल। ऊपर "▲ ऊपर · जारी / ▼ नीचे · जारी" और कितनी देर से।
- नीचे की पट्टी से 🎓 अभ्यास और 📒 Trades हटे (user: "रिमूव कर दिया तो भी चलेगा")। उनका record phone में (LocalStorage) बचा; "और" में 📦 पुराना record: 🏛 Council / 📒 Trades / 🎓 अभ्यास CSV। 📚 STUDY बटन हटा (अभ्यास में लिखता था)। ⚖ दबाव बटन वैसा। Record Auditor पर असर नहीं (🏛 Council का अपना record)। Screener tab रखा।
- सब छोटा (user: "थोड़ा छोटा कर देना जिससे पेज की साइज़ छोटी हो"): pair box, बड़ा SELL/BUY, बटन, screenshot बटन, समझाने वाली lines।
- Laptop: वही क्रम (chart + Chief box, फिर बटन, SCAN chip, फिर 6 agent एक line में + रोक-जाँच + trend line, फिर 10 card, क्यों / Levels / आज का सच)। Chief box में सिर्फ़ बड़ा MT5।
- Tests: board.test.mjs (decision, grid, scan chip) + tests/trend.test.mjs। कुल 209 pass। jsdom phone + laptop: क्रम, MT5 PUT (SELLLIMIT, sl 0), blink 3, nav 5 tab, CSV बटन, कोई error नहीं।
- बाकी: असली phone / laptop screen पर देखना (यहाँ browser नहीं)।

## v1.1.7 — 🛡 रोक-जाँच: ठीक वाला हरा, बाकी grey (27 Dec 2026, user)
- User (27 Dec): grey box देखकर लगा "trade नहीं"; फिर: "सिर्फ जो पहरेदार ठीक बोल रहा है वो हरा हो ... ठीक नहीं बोल रहा उसका कलर वही रहने दो, ग्रे, उसको लाल मत करना" → `gateTone()` (councilui.js): News साफ़ / Risk ठीक / Record (30+ order में 50%+ जीत) = हरा box; बाकी (रुको, सावधान, पता नहीं, TREND/RANGE, Record नया) पहले जैसा grey। लाल या पीला कहीं नहीं।
- Laptop Chief box की छोटी बिंदियाँ भी: ठीक = हरी, बाकी grey (बाज़ार वाली अब गुलाबी नहीं, grey)।
- Tests: board.test.mjs में रंग वाला test। कुल 203 pass। jsdom phone + laptop ठीक।

## v1.1.6 — 🏛 दो तरफ़ का बोर्ड: एक नज़र में SELL / BUY / राय नहीं (27 Dec 2026, user ने Preview B चुना)
- User (27 Dec, photo): "देखते बराबर समझना चाहिए अभी क्या पोजीशन है, कितने सेल में है, कितने बाय में है, कितने पेंडिंग में" → 2 preview (A: गोला + पट्टी, B: दो तरफ़ का बोर्ड); user: "Preview B"।
- Phone: AI COUNCIL गोला + BUY/SELL ताक़त पट्टी + रंगों की सूची हटे, उनकी जगह `boardHtml()` (councilui.js): ऊपर फ़ैसला पट्टी (▼ SELL / ▲ BUY, type · भाव, पक्का/कमज़ोर · Score), फिर "5 ▮▮▮▮▮▮ 1" वोट पट्टी (लाल SELL, धूसर राय नहीं, हरा BUY), SELL की तरफ़ (बाएँ, लाल) और BUY की तरफ़ (दाएँ, हरा) agent confidence के साथ, फिर "राय नहीं · N" (नाम), फिर 4 रोक-जाँच (News, Risk, Regime, Record)। नीचे वाला फ़ैसला card और चर्चा वैसे ही।
- Laptop: Chief box वैसा, उसके नीचे "🏛 टीम का बँटवारा" में वही बोर्ड (बिना ऊपर की पट्टी), फिर 10 agent card। बोर्ड में agent दबाएँ तो उसका card / चर्चा चमके।
- फ़ैसले वाले agent का icon बोर्ड में भी blink (v1.1.5 जैसा)। councilSvg (गोला) का code रखा है, अभी दिखता नहीं।
- Tests: tests/board.test.mjs (photo वाला SELL 5/6, कमज़ोर BUY + राय नहीं, laptop बिना पट्टी, बाज़ार बंद)। कुल 202 pass। jsdom में phone और laptop दोनों पर बोर्ड, blink, MT5 बटन ठीक, कोई error नहीं।
- बाकी: असली phone और laptop screen पर देखना (यहाँ browser नहीं, design preview B वाला)।

## v1.1.5 — 🏛 फ़ैसले वाले agent blink, badge साफ़, AI SCORE सही, S6 label हटा (27 Dec 2026, user)
- User (27 Dec, photo): "जो भी एजेंट बाय के फैसले में है वो जो आइकॉन है वो ब्लिंक होते रहना चाहिए" → गोले (phone) में Chief AI की दिशा वाले हर agent का icon लगातार blink (`.cnode.cwith`, 1.1s), पक्का हो या कमज़ोर। Laptop: Chief box के 6 icon और 10 agent card के icon (`.dav.dwith`)। उल्टा agent अब blink नहीं करता (पहले लाल झपकता था), ताकि सिर्फ़ फ़ैसले वाले चमकें।
- User (27 Dec): BUY / बराबर / साफ़ / ठीक / RANGE badge icon पर चढ़ते थे → `nodeLayout()` (councilui.js): ऊपर के 3 agent (News, Risk, Record) का badge icon के ऊपर, नाम badge के ऊपर; बाकी का नाम icon के नीचे, badge नाम के नीचे; बीच में 7px; side वाले label थोड़ा बाहर; viewBox ऊपर-नीचे 4% जगह। Test: 400px और 640px पर कोई नाम / badge किसी icon, दूसरे label या बीच के गोले पर नहीं।
- AI SCORE (26-27 Dec photo: 1 और 3 वोट पर भी 100): अब सभी 6 voter से = (दिशा वालों का confidence − उल्टों का) ÷ 600 × 100, 0–100। 1 वोट ≈ 10–15। पक्का / कमज़ोर का नियम वही (5/6 टीम + spread)।
- "PERSONAL FX (S6)" / "Strategy 6" लिखा हटाया → सिर्फ़ "PERSONAL FX" (laptop card, phone card, MT5 वाला संदेश), user अब S7 भी चलाते हैं।
- Tests: tests/blink.test.mjs (blink BUY/SELL/रुकें, layout overlap 400/640, score, S6) + council test में score ≤ टीम। कुल 198 pass।
- बाकी: phone और laptop पर असली देखना (blink, badge, score)।

## v1.1.4 — 📡 SCREENER: 32 pair, sirf STRONG BULLISH / STRONG BEARISH (mobile + laptop) (27 Dec 2026, user)
- User: "एक स्क्रीनर का पेज जिसमें सारी पेयर्स का एनालिसिस ... सिर्फ एक ही सिग्नल ... स्ट्रॉन्ग बुलिश या स्ट्रॉन्ग बेरिश ... बुलिश और बेरिश भी नहीं चाहिए, वीक ... भी नहीं ... कोई भी डुप्लीकेशन नहीं ... All pairs including US30, BTC, Forex pair, gold" + "सेम पेज ... लैपटॉप वर्जन ... पर भी ऐड करना" -> Lab jaanch ke baad: "सूची की तरह बनाओ".
- **Naya tab 📡 Screener** (nav me Analysis ke baad, ab 7 tab). Ek 🔍 ANALYSIS = MT5 feed se `feedAllBars` 15min + 1h (2 fetch, 32 pair ek saath, ~2 sec). Pair: XAUUSD, BTCUSD, USOIL, US30 + 28 forex (Data Feed EA ki Pairs line). Har pair ek hi baar (koi duplicate line nahi).
- **Niyam `src/screener.js`** (= SAMU Backtest Lab v0.9.76 `research/screener/screener.js`): 5 alag jaanch — 1H close + EMA50 vs EMA200 · 1H ADX(14) ≥ 25 + DI · 1H 12-ghante high/low dhaancha · 15m RSI(14) 55–75 / 25–45 · 15m close > EMA20 > EMA50 (ya ulta); aakhri 15m candle 2.5 ATR se badi = WAIT. Paanchon ek taraf = STRONG; baaki sab WAIT (sirf naam, chhote dabbe me). Sirf band candle. Aakhri band 15m candle 45 min se purani = "data नहीं / बाज़ार बंद" line.
- STRONG line dabao -> 🔍 Analysis usi pair par (setPair). US30 Analysis pairs me nahi (17 Dec hataya) — uski line dikhti hai par dabti nahi.
- Laptop (`?desk=1` / 1100px+): 3 column — STRONG BULLISH · STRONG BEARISH · WAIT. Mobile: upar-neeche.
- Aakhri jaanch `sfp_scr` me (tab kholne par dikhe). MT5 feed band ho to saaf wajah (TwelveData free 8 credit/min me 32 pair nahi — isliye feed zaroori).
- ⚠ card par: Lab (2.5 saal, 32 pair, Dukascopy M15): STRONG ke baad jeet 48.3% vs random 49.8% — "कौन-सा pair देखें" suchi, akela trade signal nahi.
- Tests 193 pass (naya `tests/screener.test.mjs` 6). Headless Chrome, asli Dukascopy bhaav (24 Dec 18:15 UTC tak) mock feed se: mobile 430px + laptop 1366px, 32/32 jaanche, US30 STRONG BULLISH, USDCHF STRONG BEARISH, 30 WAIT; USDCHF dabane par Analysis + USDCHF chip; koi error nahi. SACH: asli phone / laptop / live feed par nahi dekha.

## v1.1.3 — ₿ BTCUSD pair जुड़ा (laptop + mobile) (26 Dec 2026, user)
- User: "समूह एपेक्स प्राइम लैपटॉप वर्जन में BTC का पेयर ऐड करना।"
- Laptop (`?desk=1` / 1100px+) aur mobile ek hi app — pair list me **BTCUSD** (USOIL, XAUUSD ke baad). Wahi sab: 🏛 AI Council gola + Chief faisla, MT5 button (pair "BTCUSD", EA broker suffix khud lagata, jaise XAUUSDm), ⚖ dabaav, 📚 STUDY (अभ्यास page par bhi BTC).
- Data: MT5 Data Feed (BTCUSD; Pairs line me pehle se) warna TwelveData BTC/USD. Order flow: Binance **BTCUSDT** asli taker data (free). Chart 1: TradingView **BITSTAMP:BTCUSD**.
- Spread default 6.4 bhaav (user ke Exness par ~640 point); seema 0.8 × $0.25 = 20 bhaav. 0.01 lot par $1 = 100 bhaav, $0.25 = 25 bhaav.
- 🔒 बाज़ार बंद: BTC 24/7 — shani-ravi / Christmas / naya saal par band nahi (sirf aakhri candle 20 min se purani ho to "data रुका"). Baaki pair ka niyam nahi badla.
- Tests 187 pass (naya `tests/btc.test.mjs` 2). jsdom laptop (`?desk=1`, BTC mock feed ~85,900, spread 6.4): Council card, faisla SELL STOP, MT5 order {pair BTCUSD, SELLSTOP, sl 0, tp 0, exp 4}, ⚖ aur STUDY chale, koi error nahi. SACH: asli laptop / live BTC feed par nahi dekha; Data Feed EA me BTCUSD na ho to TwelveData se aayega.

## v1.1.2 — 💻 Laptop = "Design A · Command Center" हूबहू (25 Dec 2026, user)
- User (laptop photo, Edge): "स्क्रीन हाफ दिख रही है ... फुल स्क्रीन ... नीचे एनालिसिस का एक बटन पूरे पट्टे में ... 3 स्क्वायर कॉलम" -> phir Design A laptop preview ki photo: "सेम टू सेम इस तरह से"। Beech ka faisla hissa (v1.1.1) sirf ~280px chauda tha, "बाज़ार बंद — Christmas…" ek-ek shabd me toot raha tha.
- **Naya `src/deskui.js`** (pure, `tests/desk.test.mjs` 6 test): `chiefHtml` (CHIEF AI · अंतिम फ़ैसला: bada BUY / SELL / 🔒 बाज़ार बंद, type + bhaav, ✓ पक्का / ⚠ कमज़ोर, AI SCORE ghera, 6 vote agent icon + vote, News / Risk / बाज़ार, buttons **MT5 पर भेजो · मैंने लिया · छोड़ा**, tone, AUTO), `cardsHtml` (10 agent rangeen card 5-5 ki 2 row, 1250px se kam par 4), har card me apna chhota chart sirf asli data se: News (agli news + samay), Risk (spread patti vs seema), Trend (5m / 15m / 1H ▲▼ + 5m close sparkline), Price Action (aakhri 8 5m candle + 4 hisse), Momentum (RSI gauge), Order Flow (ख़रीद / बिक्री % patti), Smart Money (aaj high / bhaav / low), Volume (14 bar + 20 min ka ausat), Regime (TREND / हल्का TREND / RANGE + ADX), Record (jeet / haar dots, 0 ho to 0/30); `footHtml` (क्यों BUY / SELL / रुकें + कब गलत, LEVELS: pichhle ghante high / low + aaj high / low, आज का सच: aaj ke 🏛 फ़ैसले / सही / गलत (−$2) / बाक़ी).
- **council.js:** agent me chart ke liye asli fields: trend.sp (36 band 5m close), pa.cs (8 band 5m candle), vol.vb (14 volume / range + ausat), risk.spv / spMax / big, news.ev.
- **app.js / index.html:** body.desk par grid: upar pairs (chhote chip) + TF + bhaav; baayen bada TradingView chart (screen ke hisaab se lamba), daayen `#deskChief`; neeche poori patti ka 🔍 ANALYSIS + 🤖 AUTO; phir keys card (zaroorat ho to), 10 agent card, 3 box, record. Laptop par MT5 button ka chhota naam "MT5 पर भेजो". "मैंने लिया / छोड़ा" isi फ़ैसले ke 🏛 record me `me` (CSV me "आपने" column). Mobile = Design B gola waisa hi.
- Tests 185 pass. Headless Chrome 1366×768 (shuru me chart + Chief box), 1366 aur 1920 chaudai par mock feed (BUY) aur 25 Dec bina keys (🔒 बाज़ार बंद), mobile 430px gola same. SACH: asli laptop par abhi nahi dekha.

## v1.1.1 — 🔒 बाज़ार बंद साफ़ + data na ho tab bhi 🏛 gola + laptop par ek baar keys (25 Dec 2026, user)
- User ki laptop photo (Windows, Edge, `?desk=1`, XAUUSD 15m): (1) daayen "Live data nahi — MT5 feed band aur TwelveData key nahi", sab kadam "रुका"; (2) baayen "data नहीं: Firebase ne mana kiya (Auth chahiye)"; (3) 🏛 gola nahi, purane 9 kadam dikhe. Wajah: laptop ke browser me phone wali keys (Firebase Auth / TwelveData) nahi, data step fail hote hi run() council se pehle ruk jaata tha. Aur aaj Christmas — bazaar band.
- **Naya `src/market.js` `marketState(now, sym, lastBarT)`:** New York ghadi se (DST apne aap) — Fri 17:00 se Sun 17:00 NY = हफ़्ते की छुट्टी; 25 Dec / 1 Jan (NY taareekh) = छुट्टी; gold / oil / US30 roz NY 17:00–18:00 = 1 घंटे का break; aakhri 5m candle 20 min se purani = "data रुका". Taaza candle aa rahi ho to chhutti / break ka andaaza chhoda (broker khula).
- **council():** naye `mkt`, `nodata` — bazaar band / data nahi ho to WAIT, wajah sabse pehle; `B.big` / `B.sub` gole ke beech (🔒 बाज़ार बंद · Christmas की छुट्टी / 🔒 Data नहीं · keys कैसे डालें). Bazaar band ka nateeja 🏛 record me nahi judta (`addBrain` chhoda).
- **app.js:** data fail ho to bhi `councilEmpty()` — 10 agent "—" ke saath gola, faisla card me saaf wajah, purane 9 kadam button ke peeche. Keys na hon to card "🔑 इस laptop पर एक बार keys डालें" (3 kadam + link / code paste box + Save -> ANALYSIS). Upar ki data line ab Hindi me (`whyHi`) aur bazaar band ho to "🔒 बाज़ार बंद · …".
- **📋 Laptop link copy** (☰ और -> 🔑 Keys और Firebase): isi phone ki keys ek link me `…/?desk=1#keys=SAI1:<code>` (naya `src/keyslink.js`, parseKeys bhi yahin). Laptop par link kholte hi keys us browser me, `?desk=1` bacha rehta. `#keys=` hissa server tak nahi jaata; GitHub / repo me koi key nahi. Link sirf apne number par bhejne ki chetavni.
- Tests 179 pass (naya `tests/market.test.mjs` 8). Headless Chrome: (A) 25 Dec bina keys = gola "🔒 बाज़ार बंद · Christmas की छुट्टी" + keys card; (B) Monday bina keys = "🔒 Data नहीं" + keys card; (C) mock feed taaza candle = normal BUY faisla; (D) laptop link kholne par keys save + ?desk=1 bacha. Laptop 1920px + mobile 430px. SACH: asli laptop / phone par abhi nahi dekha.

## v1.1.0 — 🏛 AI COUNCIL: 10 AI agent + Chief AI, saare forex pair, laptop ka ek-page roop (25 Dec 2026, user)
- User (24 Dec): "फॉरेक्स ट्रेडिंग में कोई ऐसा सिस्टम ... हर एक पॉइंट का परफेक्ट डिसीजन दिखना चाहिए, वो भी रियल में, फेक कुछ भी नहीं" -> plan + preview. Pehla preview pasand nahi ("9-10 AI एजेंट हो, सबका अलग अलग लुक, डायग्नोसिस") -> 3 naye design, user ne **Design B (AI Council)** chuna ("बी सही है"), phir: "मोबाइल का SAMU FX PRIME में एक फाइनल करना और लैपटॉप का एक लिंक देना" + "ऑल फॉरेक्स पेयर ऐड करना है".
- **Naya `src/council.js`** (pure, `tests/council.test.mjs` 9 test): 10 agent, har ek apne asli data se; data na mile to "—" aur wajah (koi number banaya nahi):
  01 News Sentinel (MT5 calendar, lock = रुको) · 02 Risk Guardian (live spread vs seema, badi candle) — रोक-जाँच
  03 Trend Navigator (5m EMA50 dhalaan + 15m / 1H EMA20) · 04 Price Action (purana ⚡ 5m card ke 4 hisse = **1 vote**, 3/4 se kam = —) · 05 Momentum (5m RSI 14: BUY 50–70, SELL 30–50) · 06 Order Flow (Binance taker, warna 1-min andaaza) · 07 Smart Money (aaj high / low, pichhle ghante ka high / low, sweep) · 08 Volume Scout (Binance 1m volume, warna 1-min range) — 6 vote
  09 Market Regime (5m ADX 14: TREND / हल्का / RANGE) · 10 Record Auditor (isi phone ka 🏛 record, `e.ck = 1` wale)
- **Chief AI:** 6 vote me jis taraf zyada. ✅ पक्का = 6 me se 5+ saath + spread theek + badi candle nahi. Baaki ⚠ कमज़ोर (sirf LIMIT / STOP). Vote barabar = bhi कमज़ोर LIMIT, disha Trend Navigator ki (user 23 Dec: WAIT nahi chahiye). WAIT sirf news lock / data nahi / candle band. Order type brain5 jaisa (x = is candle me chaal ATR me; RANGE me pakka bhi 0.5 ATR par LIMIT). SL / TP nahi (PERSONAL FX S6). Score = 6 vote ka confidence jod (BUY taaqat %). "क्यों" 3 line + "कब गलत" (pichhli 3 candle ka low / high).
- **Naya `src/councilui.js`:** sone ka gola (Chief AI beech me, 10 agent chaaron or, rekha rang = vote, ghera = confidence, ulta agent jhapakta), BUY / SELL taaqat patti, har agent ki baat chat jaisi (key number + source + jaanch ka samay). Gola ka agent dabao = uski chat line chamakti.
- **app.js:** ANALYSIS ab `council()` se (S.brain = council nateeja) — AUTO, tone (sirf ✅ पक्का), MT5 button (sl 0 tp 0, body me team / score bhi), 🏛 record / CSV, पिछली जाँचें sab waise hi. Purana brain5 / 🧠 gola code bacha (Price Action agent usi ka 4-hissa card). Purane 9 kadam "📜 पुरानी जाँच देखें" button me.
- **Saare pair:** UI_PAIRS = USOIL, XAUUSD + 28 forex (pehle 8 + USOIL). Binance order flow / volume sirf USOIL + gold me; baaki pair par Order Flow "अंदाज़ा (1-min)" aur Volume "1-min candle का फैलाव" saaf likha.
- **Laptop link:** `?desk=1` (ya 1100px+ chaudi screen) = ek page: baayen pair + TradingView chart + buttons, daayen 🏛 gola + faisla + "क्यों", aur chat. URL: https://ankushchhajed7-cmd.github.io/SAMU-FX-PRIME/?desk=1
- Tests 171 pass. Headless Chrome (asli US OIL 1-min fixture, feed / Binance / news mock): mobile 430px aur laptop 1920px dono me gola, chat, faisla card, MT5 button bane, koi error nahi. SACH: asli phone / laptop par live market me nahi dekha; council ka koi backtest abhi nahi (Lab me karna baaki).
- Default chune (user ne 4 faisle nahi bataye, badal sakte hain): SL / TP PERSONAL FX ke paas, vote barabar = कमज़ोर LIMIT, Lab backtest build ke saath-saath (abhi baaki).

## v1.0.40 — 🤖 AUTO फिर पहले वाले समय पर: हर 5m candle के 2:30 पर (23 Dec 2026, user)
- User: "Abhi her minute msi analysis ho raha hai..1 st system mai alag tha analysis time" -> poochne par "पहले वाला समय".
- AUTO ab v1.0.32 se pehle jaisa: har 5 minute candle ke 2:30 par ek ANALYSIS (der ho to 4:45 tak). Har-minute wala band. MT5 feed band ho tab bhi wahi 2:30 (pehle bhi yahi tha).
- Baaki v1.0.39 jaisa: 🧠 gola, order hamesha (MARKET candle band hone tak = ~2:30, LIMIT / STOP 5 min), tone sirf ✅ पक्के par, ⚖, 📚 STUDY.
- Tests 162 pass. SACH: asli phone par nahi dekha.

## v1.0.39 — पुराना 5m card हटा, नए गोले पर 🔔 TONE बटन (23 Dec 2026, user)
- User (v1.0.38 देखकर, screenshot): "Naya chart bana hai..old ke jarurat nahi abhi..2 jaghe pe ho gaya sab...tone ka button show nahi ho raha naya chart pe".
- ⚡ purana 5m card (दबाव बराबर · 6 में से गिनती, Order flow / RSI dabbe, "🎯 trade लेने लायक 0% · अभी नहीं · trade नहीं", 4 point bars) ab NAHI dikhta. Uska data (pressure5) waise hi 🧠 gole ko chalata (code `p5UI` bacha).
- 🧠 gola bane to purane "9 कदम" aur "पुरानी राय (Fib + 10 engine, SL / TP wali)" bhi chhupe — ek chhota button "📜 पुरानी जाँच देखें" se khulte. Gola na bane (data / error) to wo pehle jaise dikhte (galti ki wajah ke liye).
- 🔔 TONE button ab gole ke card me hamesha (AUTO band ho tab bhi; AUTO chalu ho to timer dabbe wala wahi ek button, do nahi). Tone sirf ✅ पक्के order par, AUTO chalu hone par.
- Ab kahin "WAIT" / "trade नहीं" nahi (sirf news lock / data na mile tab chhoti wajah).
- Tests 162 pass. jsdom (asli US OIL candles): Analysis page par sirf 🧠 gola card dikhta, TONE button 1, koi error nahi. SACH: asli phone par nahi dekha.

## v1.0.38 — 🧠 नया गोला + पुराना 5m analysis, order हमेशा (MARKET / LIMIT / STOP), ⚖ दबाव बटन, 📚 STUDY (23 Dec 2026, user)
- User (voice): "नए रूल्स बहुत सख्त थे। पिछले 24 घंटे में ... एक भी पॉजिटिव ट्रेड नहीं" + "जो पहले वाला डाटा था हमारा वही हम रखेंगे" + "पहले नए तरीके के डिजाइन से बनाना है" + preview देखकर "प्रीव्यू बड़ा परफेक्ट ... सिर्फ वेट वाला ऑप्शन ... ज़रूरत नहीं".
- **Faisla** (`src/brain5.js`): v1.0.31 ka strict 3/3 `brain()` band (code bacha). Ab purana ⚡ 5m card (`pressure5`): 01 chal rahi 5m candle, 02 1-min dabaav, 03 pichhli 3 candle, 04 5m EMA20. ✅ पक्का = charon ek taraf (4/4) + confidence ≥ 75% (user ka purana niyam, 46 trade isi se). Baaki = ⚠ कमज़ोर. 05 Order Flow, 06 RSI sirf jaankari (ulte ho to jhapakte).
- **Order hamesha** (user: "वेट की जगह ... ऑर्डर मिला तो अच्छा रहेगा ... ज़्यादा करके तो मार्केट ऑर्डर"): x = is 5m candle me disha ki taraf chaal (ATR). पक्का: x > 1 = LIMIT 0.35 ATR peeche · x < 0.25 = STOP (pichhli 3 band 1-min ka high / low tootne par) · beech = MARKET (candle band hone tak). कमज़ोर: x > 0.5 = LIMIT, warna STOP (MARKET kabhi nahi). LIMIT / STOP 5 min. WAIT sirf news lock / data nahi.
- **SL / TP nahi** (user: "सिर्फ एस एल और टी पी की ज़रूरत नहीं ... पर्सनल एफेक्ट्स ... स्ट्रैटेजी सिक्स वाला वो वर्क करेगा"): card par sirf BUY / SELL + type + entry. MT5 order `sl 0, tp 0`, type BUYMARKET / BUYLIMIT / BUYSTOP / SELL…, pending par `exp`. EA bridge (PERSONAL FX v11.26 AppPlace) pehle se BUY/SELL STOP leta hai, SL/TP 0 lagata — EA badlaav nahi.
- **Gola** (`src/brainsvg.js`, user: "एक गोल सर्कल के ऊपर 6 एआई एजेंट ... उसके ऊपर ... सर्कल ... एनालिसिस" + "अलग अलग कलर ... मेन पॉइंट पर फोकस ... डिंडी मारती लाइट"): har agent ka apna rang, bahar ring = vote; beech ka gola = BUY / SELL + type + entry, confidence ka sone ka ghera (75% nishaan). पक्का = beech + saath wale agent dhadakte; ulta agent laal jhapakta; कमज़ोर = dashed, "⚠ कमज़ोर". WAIT shabd nahi. Preview: shared folder samu-fx-prime-v1.0.38/AI-BRAIN-preview-v1.0.38.png.
- **Tone / notification sirf ✅ पक्के par** (warna har minute). AUTO har minute waisa hi. Samay ka koi niyam nahi.
- **Record**: har order (पक्का + कमज़ोर) `sfp_brainL` me type + q + 4/4 + confidence; STOP todne par bharta (feedBrain). Card par MARKET / LIMIT / STOP / पक्का / कमज़ोर ki jeet % alag; "⬇ 🧠 record CSV".
- **⚖ chhota button** (Chart 1 header, user: "छोटा सा बारीक सा बटन ... 5 मिनट ... बाय प्रेशर ... या सेल ... मेरा डायग्नोसिस और आपका ... कौन सा सच ... 100 ट्रेड के बाद ... डिस्कशन"): dabao -> pehle aap BUY / SELL -> phir app (Binance taker, warna 1-min andaaza) ek shabd. 5m candle band hone par close > dabane ka bhaav = BUY sahi. Ginti "आप x सही · App y सही", 100 par "अब बात करें". `sfp_prsLog`. TradingView chart iframe ke andar button nahi lag sakta — isliye header me, naam ke paas.
- **📚 STUDY** (Chart 1 header, user: "स्टडी का ... बटन ... अभ्यास में अपना रिकॉर्ड जुड़ जाएगा। सही है गलत"): usi pair par aap BUY / SELL (ya "🧠 AI: …") -> 🎓 अभ्यास record (mode 'study'), wahi 15 मिनट / $0.25-$0.50 / −$1 jaanch. Ek waqt me ek abhyaas.
- Purane 5m data (xcheck, US OIL 11–15 Dec 2025, 3,744 minute-jaanch): 13% पक्के (MARKET 60%, STOP 28%, LIMIT 12%), ✅ पक्के ~39 / din (tone). कमज़ोर ki jeet jaanchi nahi — DEMO record se.
- Tests 162 pass (brain5 9 naye). jsdom (asli US OIL candles, feed / accounts mock): 6 agent gola, SELL LIMIT / BUY STOP card, MT5 order {SELLLIMIT 57.291, exp 4, sl 0, tp 0}, ⚖ BUY / BUY record, STUDY -> अभ्यास pend mode study; koi error nahi. SACH: asli phone par nahi dekha.
- Agla (user): 1-2 naye AI agent baad me; ⚖ 100 ke baad baat.

## v1.0.37 — ⏱ 1 minute der wali galti theek + purane backtest ka sudhaar (23 Dec 2026, user)
- User: "चेंज के बाद लास्ट 24 आवर में एक भी एंट्री मिली नहीं। स्कैल्पिंग की एंट्री चाहिए थी ... $0.25 से $0.50 ... वेट ही बता रहा है।"
- Jaanch: app ka asli `brain.js` pichhle 24 ghante (22 Dec 7:43 PM → 23 Dec 7:43 PM IST, Dukascopy) har minute: 1,376 me 16 minute par BUY / SELL (12 mauke), baaki WAIT. 10 LIMIT nahi bharte, 2 trade: +$0.32, −$2.06. Yaani niyam hi bahut kam bolta hai. Spread 0.020 se upar ho to 16 ke 16 band. Phone par ek bhi kyun nahi dikha — "🧠 पिछली जाँचें" se hi pata chalega.
- **Galti 1 (theek):** Trades ki har-minute jaanch (`updateTrades`) kabhi-kabhi minute badalte hi 1-min candles le leti thi, aur AUTO ki :15 wali jaanch wahi jama list padhti thi -> aakhri candle gayab, 🧠 ka signal 1 minute der se. Ab `data.js barsStale` purani list pehchaan kar dobara laata hai. Chrome me asli app + 22 Dec 9:55–10:06 PM ke bhaav: BUY MARKET pehle 10:03:15 par, ab 10:02:15 par.
- **Galti 2 (theek):** Binance se 8 candle maangte the, 📊 Volume agent ko 12 chahiye -> hamesha "—". Ab 30. (Volume sirf jaankari, faisla nahi badalta.)
- **SUDHAAR — v1.0.31 ka backtest galat tha:** US OIL "+$12.4 / +$51.0" aur "$0.50 ki seema se nuksaan" M1 candle ke high tak $0.10 trailing maan lene se aaya tha. Asli tick (Lab `research/fx-prime-scalp/REPORT.md`, 1 Jun–23 Dec 2026): 3/3 niyam 607 trade, 78% jeet, **−$83.6 (−$0.14 / trade)**. Dheele niyam: 10 trade/din −$279, 74 trade/din −$1,587. Isliye niyam dheela NAHI kiya. 🧠 card par ab "⚠ सिर्फ़ DEMO" + asli number.
- Niyam (3/3, spread, news, order flow), exit, MT5 button, TONE — kuch nahi badla. Tests 153 pass, Chrome me koi error nahi.
- Baaki (user ka faisla): DEMO ke liye "⚡ SCALP अभ्यास" mode (~10 entry/din, sirf DEMO account par bheje), ya scalping chhod kar bada TF (Lab: US OIL 4h MA50).

## v1.0.36 — ⏰ samay ka koi hisaab nahi (23 Dec 2026, user)
- User: "शाम को 6:30 से 12:30 बजे रिस्की टाइम है, इसमें एसएल ज़्यादा लग रहे। अभी तक जितने भी मेरे एसएल लगे सभी इसी टाइम में लगे ... ये ट्रेड कभी भी मैं जब मोमेंट मिले, अच्छा कंडीशन मिले, लगना चाहिए ... समय का हिसाब मत रखो इसमें कुछ।"
- 🧠 Brain me samay ka koi gate / vazan pehle bhi nahi tha — sirf US OIL ka label (`sess` 'best' 13–19 UTC / 'weak'). Ab label poora hata: card ki line "⚠ US OIL का कमज़ोर समय (शाम 6:30 – रात 12:30 IST सबसे अच्छा)" / "✓ सबसे अच्छा समय", MT5 confirm ki line, AUTO notification ka "(कमज़ोर समय)", `brain()` ka `sess` aur 🧠 record ka `sess`. Trade kisi bhi samay, jab 3/3 + spread + news + order flow theek.
- Purani baat radd: v1.0.31 ki "US OIL samay (13–19 UTC = शाम 6:30 – रात 12:30 IST सबसे अच्छा)" ab app ka niyam / salah nahi (Lab ka NY-samay test sirf research).
- Purane "सिर्फ़ जानकारी" hisson me (⚡ card ka engine, सच्चा record ka Asia / London / NY column) samay sirf record ke liye — MT5 / 🧠 faisle par asar nahi; nahi chheda.
- 3/3, spread (oil 0.020 / gold 0.20), news, order flow, tone, AUTO har minute — waise hi. Tests 151 pass, jsdom koi error nahi.

## v1.0.35 — 🧠 har WAIT ki poori wajah + "पिछली जाँचें" (23 Dec 2026, user)
- User: "कल रात को जब से स्टार्ट किया तब से अभी तक वेट ही बता रहा है" + Exness screenshot "एक्सनेस 3 डिजिट ब्रोकर है" (USOILm 83.421 / 83.435 = spread 0.014, XAUUSDm spread 0.20).
- Jaanch (Lab `research/fx-prime-entry/WAIT-CHECK-2026-12-23.md`): Dukascopy M1 par app ka `brain.js` har minute, raat 11:30 PM – 11 AM IST: US OIL me sirf 5 minute 3/3 (6:35, 7:43, 7:44, 7:55, 10:46 AM, sab SELL). Spread 0.014 par ye 5 SELL LIMIT bante. Paanchon me 1m RSI(9) 31–35 (30 ke bilkul paas) aur Binance order flow BUY hota to WAIT — Exness ki candles thodi alag hon to Momentum "बहुत खिंचा" ho sakta. Spread ka hisaab sahi mila: feed `sp` = ask − bid (bhaav me, 0.014), seema oil 0.020 / gold 0.20 (`>` hai, 0.20 barabar = ठीक). Koi code bug nahi mila; asli raat ka feed yahan se nahi padh sakte.
- Badlaav (niyam wahi, faisla wahi — test: same 151):
  1. `brain.js` `gates`: Spread / Order flow / News / Bazaar ki jaanch ab hamesha (3/3 na ho tab bhi), card par ✓ / ✗ chips.
  2. WAIT ki pehli line me naam: "3 में से 2 ही साथ (3/3 चाहिए) · SELL के साथ नहीं: Trend".
  3. "🧠 पिछली जाँचें": har ANALYSIS (auto + haath) ka chhota record (`sfp_brLog`, aakhri 300; card par aakhri 60): samay, ▲▼· (Trend Momentum Smart Money), faisla, spread, wajah, ✗ jaanch. Agli baar WAIT ki asli wajah phone par hi dikhegi.
- Tests 151 pass. jsdom: spread 0.05 -> "✗ Spread 0.050 … ✗ बाज़ार सुस्त", log line; spread 0.014 -> SELL LIMIT 57.310, sab ✓, MT5 order SELLLIMIT exp 4; koi error nahi.

## v1.0.34 — 🚀 🧠 LIMIT bhi MT5 par (PERSONAL FX v11.25 ke saath) (23 Dec 2026, user)
- User: "अभी जो नए चेंजेस किए वो पर्सनल इफेक्ट्स में ऐड करना पड़ेगा ना ... फाइनल करने से पहले मुझे बताना क्या क्या कर रहे हैं" -> plan diya, user ne −$2 ke baad "आप ख़ुद निकालें" chuna.
- 🧠 LIMIT faisla ab MT5 button se bhi: button "🚀 USOIL SELL LIMIT 57.310 → MT5 · PERSONAL FX", LIMIT ki 5 min seema me (aakhri 30 sec band). Order: type SELLLIMIT / BUYLIMIT, entry = 🧠 entry, `exp` = bache minute (kam se kam 1). PERSONAL FX v11.25 utne min me na bhara pending hata deta; v11.24 60 min me hatata (confirm me likha).
- Bhaav pehle hi entry ke paar ho to `buildOrder` MARKET bhejta (pehle jaisa). MARKET: 2 min, pehle jaisa. Confirm + aapka button dabana zaroori (app khud kabhi nahi bhejta).
- Tests 150 pass. jsdom (asli US OIL candles, accounts mock): 🔴 SELL LIMIT 57.310 -> button chalu -> order {type SELLLIMIT, entry 57.31, exp 4, src "SAMU FX PRIME 🧠", acct DEMO} -> "MT5 पर भेजा ✓"; koi error nahi.
- SACH: asli phone / MT5 par nahi dekha. PERSONAL FX v11.25 compile + DEMO pehle.

## v1.0.33 — 🔔 TONE ab 🧠 3 agent saath (BUY / SELL) aate hi (22 Dec 2026, user)
- User: "3 AI एजेंट एग्री होना ज़रूरी है ... जब 3 एजेंट प्लस में आएंगे तब टोन बजते ही मैं उसे एनालिसिस करूँगा" + "ऐप चालू है और मोबाइल बंद है तो टोन बज रहा है, तो वो सेम वैसे रखना है ... जब 3 एजेंट साथ में हो और MT5 का बटन ओपन हो जाए, उस टाइम मुझे टोन बजना चालू होना चाहिए ... शायद इसके लिए VPS में जाने की ज़रूरत नहीं है।"
- Pehle: 🔔 TONE har 5m candle ke 2:30 se 30 sec pehle ulti ginti me bajti thi (faisle se koi lena-dena nahi).
- Ab: AUTO + TONE chalu ho aur har minute wale auto ANALYSIS me 🧠 MASTER AI BRAIN ka final BUY / SELL aaye (Trend + Momentum + Smart Money 3/3 + saare filter), tab tone 60 sec bajti hai (pehle 10 sec dheemi, phir tez, aakhri 40 sec sabse tez) + notification. MARKET (MT5 button khula) aur LIMIT ("MT5 में ख़ुद लगाएँ") dono par. WAIT par chup.
- Faisla (user 23 Dec 2026, poochne par): "दोनों पर बजे" — tone MARKET aur LIMIT dono par rahegi (sirf MT5 button wala vikalp nahi chuna).
- Rokna: app par kahin bhi tap, ya timer dabbe me "🔔 USOIL SELL · tone रोकें". TONE / AUTO band ya news lock = turant band.
- Usi pair + usi disha par 5 min tak dobara nahi bajti (`sigFresh`); disha badli = turant nayi tone.
- Screen band wala tareeka (v1.0.24: chup awaaz loop + notification bar "SAMU FX PRIME चालू") waisa hi; saari 60 tone Web Audio ki ghadi par pehle se lag jaati hain.
- Purani ulti ginti wali tone hata di (`tonePlan` alerts.js me test ke liye bacha, app me use nahi). Tone ki awaaz (🚨 Alarm / Siren / घंटी / Gold / Beep) waisi hi.
- VPS / server nahi (user). Seema: Chrome / app poora band ho ya phone ne Chrome band kar diya to tone nahi.
- Tests 150 pass (sigPlan, sigFresh naye). jsdom (asli US OIL candles, spread 0.014, AUTO + TONE): 🧠 SELL LIMIT 57.310 par tone shuru + "tone रोकें" button; button dabate hi band; agle minute phir SELL LIMIT aaya to dobara nahi baji (5 min niyam); WAIT (spread 0.05) par nahi; koi error nahi.

## v1.0.32 — 🤖 AUTO चालू = हर मिनट अपने आप ANALYSIS (22 Dec 2026, user)
- User: "ऑटो ऑन है तो हर मिनट में ऑटो एनालिसिस स्टार्ट होना चाहिए। यहाँ पे मुझे बार बार एनालिसिस का बटन दबाना पड़ रहा है और टोन का ऑप्शन, इसको हम बाद में देखेंगे, पहले ये प्रॉब्लम सॉल्व करना।"
- Pehle: AUTO sirf har 5m candle ke 2:30 par chalta tha, aur 🧠 WAIT card "अब फिर ANALYSIS दबाएँ" bolta tha.
- Ab: AUTO चालू ho to har minute, 1m candle band hone ke 15 sec baad (`AUTO_SEC`), ANALYSIS apne aap (`autoNext`, `autoTick`). App busy ho to us minute chhod deta hai. MT5 Data Feed band ho to sirf 5m ke 2:30 wala (TwelveData credit bachat) — card par "⚠ MT5 feed बंद" line.
- 🧠 card me AUTO timer (`#brAuto`, agli jaanch + pichhla nateeja). WAIT par "🤖 अगली auto जाँच m:ss में"; trade ka samay khatam ho to "समय खत्म — 🤖 अगली जाँच …". AUTO band ho to purana text.
- Auto ANALYSIS par page upar-neeche nahi kudta (scroll wapas wahin). 🧠 BUY / SELL alert par card tak le jaata hai (pehle jaisa).
- TONE ko nahi chhua: abhi bhi purane 5m 2:30 samay par (`toneNext`) — user: "टोन का ऑप्शन ... बाद में". Purana ⚡ card bhi waisa hi (faisla baad me).
- Tests 148 pass. jsdom (AUTO dabaya, 150 sec, asli US OIL candles + feed mock): har minute 1-min fetch + 🧠 card ka samay 11:57 → 11:58 → 11:59 badla, brLeft "🤖 अगली auto जाँच 0:56 में", koi error nahi.
- SACH: asli phone par nahi dekha. Phone screen band / Chrome background me ho to browser timer rok sakta hai — tab AUTO bhi rukega (app khula rakhein).

## v1.0.31 — 🧠 MASTER AI BRAIN: 9 agent गोले में, strict फ़ैसला + Chart नंबर 2 abhi band (22 Dec 2026, user)
- User: "8 card ... MASTER AI BRAIN (सभी आठ एजेंट का निर्णय, विरोधाभास और Confidence)" + "डेल्टा ... 9th" + "ऑर्डर फ्लो भी रखेंगे" + "स्कैल्पिंग के हिसाब से" + "मिनिमम 0.25 ... 0.25 को लॉक ... हर 0.10 पे आगे" + "$2 के बाद अपोजिट साइड की ट्रेड ... मैन्युअली" + "टिपिकल स्ट्रक्ट नेम (strict niyam) के साथ फाइनल करो। सारे जो ट्रेडिंग एजेंट एक सर्कल में और उसके पीछे बाय या वेट, और जो फाइनल डिसीजन होगा वेट वाला वो शो होगा" + "चार्ट नंबर 2 ... निकाल देना ... बाद में हम अलग से पेज पे देखेंगे".
- Naya `src/brain.js` (pure, tests/brain.test.mjs 10 test). 9 agent: 01 Trend (5m EMA50 dhalaan + bhaav us taraf + 15m EMA20), 02 Momentum (1m RSI 9 BUY 50–70 / SELL 30–50; 5m RSI 14 ≥75 / ≤25 = rok), 03 Volatility (1m ATR / 60 min ausat: suust = ATR·√5 < target + spread, 3 guna = tez, 2 bar me 2×5m ATR candle = WAIT), 04 Smart Money (pichhle ghante ka high/low sweep > 30 min BOS), 05 Volume (Binance 1m volume / 20 ausat + VWAP — sirf jaankari), 06 News (30 min pehle se 15 min baad WAIT), 07 Regime (5m ADX ≥20 trend, kam = LIMIT), 08 Execution (1m EMA20 se doori ATR me, aakhri 1m candle, live spread), 09 Order Flow (⚡ wali Binance / andaaza line).
- Faisla: Trend + Momentum + Smart Money TEENO saath (3/3), warna WAIT. Order flow ulta = WAIT (बराबर = rok nahi). Spread > 0.8 × target bhaav (oil 0.020, gold 0.20) = WAIT; spread pata nahi = rok nahi, card par likha.
- Order type: MARKET = bhaav 1m EMA20 ke 0.3 × 5m ATR andar + aakhri 1m candle us taraf · LIMIT = 0.5 ATR se zyada khincha (1m EMA20 par) ya sideways (0.3 ATR behtar bhaav), 5 min me na bhare to radd · STOP nahi (backtest me lagbhag kabhi nahi bana) · baaki WAIT 1–3 min (wajah ke saath).
- Exit (dikhana): +$0.35 par stop +$0.25, phir har +$0.10 par stop $0.10 aage; $0.50 ki seema NAHI (backtest me seema se nuksaan); −$2 par ulta trade bhaav (user khud). Levels 0.01 lot `train.js usdPer` se (USOIL $0.10 = $1, gold $1 = $1).
- UI: Analysis me sabse upar 🧠 card — SVG gola: 9 agent ghere me (har ek ke neeche BUY / SELL / WAIT / ठीक / TREND), beech me gold-silver mirror circle me MASTER AI BRAIN ka final (WAIT ho to WAIT); neeche final patti + ulti ginti, WAIT ki wajah, levels, spread, US OIL samay (13–19 UTC = शाम 6:30 – रात 12:30 IST सबसे अच्छा, baaki "कमज़ोर समय"), "हर agent की वजह", 🧠 record.
- MT5 button ab 🧠 card me aur sirf 🧠 MARKET par, faisle ke 2 min tak (disha 🧠 ki). LIMIT = "MT5 में ख़ुद लगाएँ" (EA LIMIT leta hai ya nahi pakka nahi). WAIT = band. Purana ⚡ card + purana final card = "सिर्फ़ जानकारी", unka MT5 button hata. 🤖 AUTO alert ab 🧠 BUY / SELL par.
- 🧠 record `sfp_brainL` (1000 tak): har BUY / SELL faisla, nateeja 1-min candles se (backtest jaisa: LIMIT bhara / नहीं भरा, −$2 = LOCK, trailing, 240 min = TIME). Card par: n बंद · जीते · −$2 · कुल $. 5 min me usi pair par doosra nahi.
- 1m candles ab 150 maangte, 5m 300 (Data Feed EA Bars_N = 250 deta hai). Binance klines 30 (Volume ke liye).
- Chart नंबर 2 band: `app.js C2_ON = false` (c2Boot / c2Mount / c2Redraw nahi chalte, 30 sec wala fetch bhi nahi), index.html me `#c2Wrap hidden`. Code (chart2.js, regime.js, tests) waisa hi — wapas = C2_ON true + hidden hatao.
- Backtest (Dukascopy M1, 2025 banaya / 2026 jaancha, 0.01 lot, −$2 = −$2 gina): US OIL 13–19 UTC spread 0.014: 2025 210 trade 78.6% +$12.4, 2026 287 trade 73.5% +$51.0 (12 me 10 mahine plus); usi samay sikka +$5.3 / +$25.8, ulta −$6.2 / +$8.2; spread 0.03 par minus. Purana ⚡ 4/4 + 75% apne ulte se bhi kamzor. Gold ka plus trailing se (sikka bhi plus). Volume / Order flow / News ka purana data nahi — demo se. Poora: /mnt/project-files/fx-prime-ai-plan/FINAL ENTRY RESULT.md + backtest/bt.py.
- JS = Python jaanch: asli US OIL 12–16 Dec 2025 ke 2,613 minute par app ka faisla backtest ke faisle se 100% mila (10 trade, disha + LIMIT + bhaav). `tests/fixtures-oil.json` = ek asli pal.
- Tests 148 pass. jsdom (asli US OIL candles, feed mock): spread 0.014 → 🔴 SELL LIMIT 57.310, 9 gole, button "MT5 में ख़ुद लगाएँ", record me 1 इंतज़ार; spread 0.05 → ⏸ WAIT (spread + सुस्त), button band; Chart 2 chhupa; koi error nahi.
- SACH: asli phone par nahi dekha. Fayda chhota (oil ~+$0.18 / trade, sirf kam spread par). Pehle demo, 100 trade ke baad faisla.

## v1.0.30 — 📦 Chart नंबर 2: app band ho tab ke BUY / SELL bhi asli samay par (22 Dec 2026, user)
- User: "सपोज ऐप बंद भी था और उस टाइम अगर बाय का ट्रेड लगा तो वो बाय का ट्रेड वहाँ पे प्लेस होना चाहिए ... सेल का ट्रेड ... वहाँ टाइम पे उसका एग्ज़िट ... भले वो मुझे ऐप खुलने के बाद दिखेगा ... लाइव के हिसाब से".
- Har pair + TF ki BAND candles phone me jama: `sfp_c2h_<pair>|<tf>` ("t,o,h,l,c;…", aakhri `HIST_MAX` 1500 = 5m ~5 din, 15m ~15 din, 1H ~2 mahine). App khulte hi feed ki candles (~250) jama history se jodi jaati hain (`regime.js histMerge`, jama band candle kabhi nahi badalti).
- Rang ka niyam + 📒 trade + 💰 khata ab POORI jama history par chalte hain (chart par sirf aakhri 300 candle, `viewOf`). Isliye app band raha aur feed me beech ki candles mil gayin, to us samay ke BUY entry / SELL exit apne asli samay + bhaav par bante hain — bilkul waise jaise app khula rehta (test: lagatar vs band-khula = same signals).
- Kitni der band reh sakta hai bina gap: jitna feed peeche deta hai — 5m ~250 candle ≈ 20 ghante, 15m ≈ 2.5 din, 1H ≈ 10 din.
- Usse zyada band = gap (`{from, to}`, `sfp_c2gaps`, aakhri 20). Gold / forex: TwelveData key ho to beech ka samay `data.js tdRange` (start_date/end_date, 1 credit) se bhara jaata hai. USOIL TwelveData me nahi (FEED_ONLY), to gap rehta hai. Khate me saaf likha: "⚠ इस समय का data नहीं मिला … X से Y तक" + kitne trade adhoore ho sakte; 📒 trade par "⚠ बीच में data नहीं". Bhar jaane par gap apne-aap hat jaata (`gapsClean`). Weekend / bazaar band bhi gap dikh sakta hai.
- Khate me "📦 phone में N candle जमा (… से)".
- Pakka raasta (aage, user chahe to): Data Feed EA (VPS) har TF ki zyada candles (1500+) bheje, ya GitHub Actions har 5–15 min feed padhkar trade record likhe — tab phone band hone se fark nahi.
- Tests 138 pass (3 naye: jama + feed = lagatar wale signal, gap + gapHit + bharne par hatna + jama candle nahi badalti + HIST_MAX, viewOf). jsdom: 599 candle jama → 24 trade khate me; gap wala case → ⚠ line, koi error nahi.

## v1.0.29 — 💰 Chart नंबर 2: $100 का virtual खाता, saare trade (22 Dec 2026, user)
- User: "$100 का एक वर्चुअल अकाउंट भी वहाँ पे ऐड करना ... 6ठे ट्रेड में अगर प्रॉफिट हुआ तो वो $100 में ऐड होते जाएंगे। सिर्फ 5 ट्रेड मुझे दिखाते रहेंगे, लेकिन वर्चुअल बैलेंस में सारे ट्रेड का ... हिसाब".
- Har pair + TF ka alag khata, phone me `sfp_c2acct` (`{"USOIL|5min": {start, from, bal0: 100, tr: [...]}}`, 2000 trade tak). Trade = wahi jo 📒 table me (signal close se agle ulte signal close tak, 0.01 lot).
- Gintee (saral raasta): pehli baar khulne par chart par dikh rahe saare band trade (~250 candle) jud jaate hain, phir har 30 sec ke taaze par sirf NAYE band trade (entry >= aakhri jude trade ka exit) — ek trade do baar nahi, juda trade badalta nahi. App band raha to beech ke trade tabhi judenge jab wo khulne par chart ki 250 candle me hon.
- `regime.js acctMerge` / `acctStats` (pure): balance (spread ke bina), spread ke baad balance, kamaai, n trade, jeete / haare, sabse neeche gaya balance, sabse badi girawat (peak se). `lastTrades` ab `all` bhi deta hai.
- UI (📒 table ke upar): "💰 Virtual खाता · USOIL 5m  $112.77", $100 से शुरू · कमाई · spread के बाद बैलेंस, n trade · जीते · हारे · सबसे नीचे · सबसे बड़ी गिरावट, gintee kahan se + pehla trade, "↺ $100 से नया शुरू" (confirm ke baad; reset ke baad sirf aage shuru hone wale trade).
- Kuch nahi badla: rang ka niyam, 📒 5 trade, chart 1, ANALYSIS, AUTO, record.
- Tests 135 pass (2 naye: pehli baar sab + phir sirf naye + chalu nahi + 12 trade sab gine; reset ke baad ke trade + HTML). jsdom USOIL 5m: 9 trade, $112.77, koi error nahi.

## v1.0.28 — 📒 Chart नंबर 2 के नीचे पिछले 5 trade (22 Dec 2026, user)
- User: "पिछले 5 ट्रेड का डिसीजन ... बाय का ट्रेड मिला और उसके बाद सेल का ट्रेड मिला तो कितने डॉलर का प्रॉफिट हुआ या लॉस ... साइडवेज मार्केट में बाय सेल इमीडिएट आ जाते हैं तो ... $1 प्रॉफिट में रहा होगा या लॉस में" + "नए चार्ट में सिर्फ" (chart 1 nahi badla).
- Har rang wala signal = ek trade: signal candle ke close par entry, agle ULTE signal candle ke close par exit, 0.01 lot ($ = `train.js usdPer`: USOIL $0.10 = $1, gold $1 = $1).
- `regime.js lastTrades(r, closed, {per, sp, n, last})` (pure, tests): aakhri 5 band trade (naya pehle) + चालू trade (chal rahi candle ke bhaav tak); har trade: disha, entry / exit samay + bhaav, kitni candle, $ (spread ke bina + spread ke baad), beech me sabse zyada plus / sabse bura minus (entry ke baad ki candles ke high / low), "$1 छुआ?", ⚡ जल्दी पलटा = 3 ya kam candle (sideways). Jod: n जीते · n हारे · कुल $ · spread ke baad $ · kitne जल्दी पलटे.
- Spread (tay, record jaisa): USOIL 0.04 (= $0.40), gold 0.25, forex `spOf` — `chart2.js c2Spread`.
- UI: chart 2 ke neeche "📒 पिछले 5 trade (0.01 lot)" — chalu trade upar, silver jod-patti, har trade ek chhota card (जल्दी पलटा = narangi border).
- Sudhaar: paas-paas ke BUY ▲ / SELL ▼ nishaan ab ek-doosre par nahi chadhte (sideways me turant palat, user screenshot); "अभी: 🟢 BUY" ka emoji ab sunehra nahi (header ki gold chamak span par nahi).
- Kuch nahi badla: chart 1, rang ka niyam (4/6 × 2), ANALYSIS, AUTO, record, अभ्यास.
- Tests 133 pass (2 naye: BUY→SELL $ + spread + best/worst + chalu; aakhri 5, naya pehle, जल्दी पलटा + HTML). jsdom (USOIL 5m): 5 trade 2 जीते 3 हारे, kul +$3.88, spread ke baad +$1.88; ek BUY beech me +$14.91 tak gaya par rang badalne par +$3.58 par band — exit der se.
- Aage (user ke kehne par): Entry / SL / TP ka niyam.

## v1.0.27 — 📊 Chart नंबर 2: रंग वाला BUY / SELL + tools patti hatayi (22 Dec 2026, user)
- User: "इस तरह से एक इंडिकेटर बनाना है ... जब तक मार्केट में ... सेल की तब तक ... रेड कैंडल ... बाय का हो तो सिर्फ ग्रीन" + "करंट चार्ट ... चार्ट नंबर 1 और ... चार्ट नंबर 2 में डालना। अभी सिर्फ मुझे बाय और सेल का सिग्नल देना है। एंट्री SLTP का हम बाद में" + "दोनों चार्ट में ... टूल्स वाला स्क्रीन ... हटा देना"। Dikhawat LuxSignals ke ad jaisi (screenshot).
- Analysis par: "📈 Chart नंबर 1 · TradingView" (pehle jaisa, ab `hide_side_toolbar: true` — baayen drawing tools ki patti nahi; upar ki TF patti wahi) aur uske neeche "📊 Chart नंबर 2 · रंग वाला BUY / SELL" (apna SVG, gold border, koi tools patti nahi).
- Chart 2 data: wahi pair + TF chips (5m / 15m / 1H), `series(…, 250)` — MT5 feed (0 credit), har 30 sec taaza (sirf Analysis khula ho). Feed band = pair / TF badalne par ek baar TwelveData, 30 sec wala taaza nahi (credit bachat).
- Logic `src/regime.js` (pure, LLM nahi). Har BAND candle par 6 एजेंट vote (+1 BUY / −1 SELL / 0): 1) यह candle (body > 0.15 ATR) 2) दबाव (pichhli 3 candle me close kahan band: Σ(2c−h−l)/Σ(h−l), ±0.2 — purani candles ka 1-min data nahi milta, isliye isi TF par) 3) पिछली 3 candle (⚡ card jaisa wazan) 4) EMA20 (⚡ card wala formula) 5) RSI(14) 50 ke upar / neeche 6) बड़ा TF trend (5m→15m, 15m→1H, 1H→4H, isi data ko jod kar EMA20 + dhalaan). Order flow nahi (purana data nahi).
- Rang ka niyam: 6 me se 4+ ek taraf, LAGATAAR 2 band candle → rang palta, us candle par BUY ▲ (hara, candle ke neeche) / SELL ▼ (laal, upar). Warna rang wahi. Pehli 25 candle grey (garam hone me). Chal rahi candle halki (gini nahi). Repaint nahi (har candle ka rang sirf usi tak ki candles se).
- Candles ka rang = us samay ka haal (khud hari / laal nahi). Chart chauda (8 px / candle), shuru me sabse nayi dikhe, baayen khiskao = purani. Candle dabao = uske 6 एजेंट ✓/✗/– + BUY n/6 · SELL n/6. Upar "अभी: 🟢 BUY / 🔴 SELL". Neeche line "N candle में X बार रंग बदला · BUY · SELL · औसत हर K candle"; "📍 संकेत कहाँ मिले" (aakhri 20: samay, close, "रंग बदलने तक" chaal — sirf dekhne ke liye, TP nahi).
- US OIL (Dukascopy M1, 28 Sep–19 Dec) par jaancha: 250 candle me median ~10 palat (5m), ~8 (15m), ~12 (1H); 5m me har ~26 candle par ek palat. Agle ulte signal ke close tak chaal sirf ~30% baar plus me (5m 30%, 15m 35%, 1H 27%) — rang badalne par TP der se aata hai; SL/TP tay karte samay dhyan.
- Kuch nahi badla: ANALYSIS, ⚡ card, AUTO / TONE, सच्चा record, paper, MT5 order, अभ्यास, EA जाँच.
- Tests 131 pass (7 naye `tests/regime.test.mjs`: chadhai 6/6 BUY / girawat 6/6 SELL, grey warm-up + BUY/SELL nishaan, 2 ulti candle se nahi palta, repaint nahi, bada TF, khaali data + flip line, SVG + candle dabao). jsdom: USOIL 5m 249 candle → 10 palat, svg + BUY ▲ / SELL ▼, candle dabao = 6 एजेंट, 15m badla, TradingView me hide_side_toolbar true, koi error nahi.
- SACH: asli phone par nahi dekha; feed kitni candle deta hai (250 maangte hain) phone par pata chalega.
- Aage (user ke kehne par): Entry / SL (swing / $2 / ATR) / TP (rang badalne par?) tay karna.

## v1.0.26 — 🎓 रोज़ का अभ्यास: chart dekh ke BUY / SELL, 15 मिनट me सही / गलत (22 Dec 2026, user)
- User: "लाइव कैंडल देख के मैं एनालिसिस कर सकूँ ... मेरी आँखें इतनी परफेक्ट हो जाए" + "एनालिसिस बटन दबाऊंगा, आप मुझे एक चार्ट देंगे ... मैं बाय या सेल ... 10-15 मिनट के बाद ... सही था या गलत" + "टारगेट 25 या 50 हिट होते ही राइट ... अपोज गया $1 तो रॉन्ग" + "स्प्रेड ... बाद में".
- Naya nav tab **🎓 अभ्यास** (`#s-train`, nav ab 6 button: Analysis · अभ्यास · Trades · Gold · EA जाँच · और). Logic `src/train.js` (pure, tests), screen `src/trainui.js`.
- Do tarah: **🔴 Live chart** (MT5 feed ka abhi ka 5m chart, har 5 sec taaza) aur **⚡ पुराना chart (तुरंत)** (feed ki pichhli 1-min candles me se koi ek pal; BUY / SELL dabate hi agli 15 one-min candle chart par khulti hain, intezaar nahi).
- Pair chips: USOIL (default) + XAU + 7 major. Target chip $0.25 / $0.50 (yaad rehta, `sfp_trtgt`). Rok hamesha ulta $1. Hisaab 0.01 lot: USOIL $0.10 bhaav = $1, gold $1 = $1 (`usdPer` = pipUsd / pip). **Spread nahi** (user).
- Chart (SVG, apna): pichhli 36 five-min candle + EMA20 (teal) + abhi ka bhaav; faisle ke baad ENTRY (gold), TARGET (hara), −$1 (laal) lines + "फ़ैसला" lakeer; replay me baad wali candles khokhli (outline).
- Faisle se pehle app ki apni raay **nahi dikhti** (aankh khud seekhe). Faisle ke pal: pressure5 (⚡ card wala) + Binance order flow (live, XAU / USOIL) → `teach()` snapshot.
- Jaanch (`judge`): 1-min candles jo faisle ke BAAD shuru huin (faisle wale minute ki candle nahi — uska high/low pehle ka ho sakta) + app khula ho to har 2.5 sec ka bhaav (tick). Har candle uske band hone ke samay ginti. Ek candle me target + $1 dono = गलत (ledger jaisa saavdhaan). 15 मिनट me kuch nahi = ⏱ समय खत्म (aakhri bhaav + $). Aakhri minute ki candle ka 90 sec intezaar, phir band.
- App band kar sakte hain: `sfp_trpend` me faisla, khulte hi (koi bhi tab) MT5 ki 1-min candles se jaanch poori. Feed 1-min ~60 candle maangta hai — 1 ghante se zyada band raha to "candles नहीं मिलीं" ke saath समय खत्म.
- Nateeja card: ✅ सही / ❌ गलत / ⏱ समय खत्म, kitne मिनट me, entry, sabse zyada aapki taraf / ulta ($); "⚡ App का 5m: BUY 71% → सही/गलत" (app ki raay bhi usi niyam se jaanchi); **📝 सबक** (chart saath / ulta, kaun se hisse ulte the, target ke kareeb se palta, der se ghuse >2 ATR, candle nayi <1 min, app ki raay alag); **faisle ke samay chart**: aakhri band 5m candle ki banawat (hammer / upar wick / doji / badi hari-laal), chal rahi 5m candle, 1-min दबाव, pichhli 3 candle, EMA20, high/low टूटा, order flow, RSI — har ek ✓ साथ / ✗ उल्टा / – बराबर + "6 वाला नियम n/6 साथ".
- Record `sfp_train` (1000 tak, ledger / paper se alag): aaj n/20 (lakshya 20, progress bar), aaj सही % (सही / (सही + गलत), समय खत्म alag), 🔥 लगातार सही + sabse zyada, kul / Live / पुराना chart %, table "6 में से साथ (0–2 / 3–4 / 5–6) → फ़ैसले, सही %". 📜 पिछले 20 फ़ैसले, dabao = poori jaanch + सबक.
- Alert: Settings ka 🔔 Alert chalu ho to nateeja par notification, warna toast.
- Kuch nahi badla: ANALYSIS, ⚡ card, AUTO / TONE, सच्चा record, paper, MT5 order, EA जाँच.
- Tests 124 pass (11 naye `tests/train.test.mjs`: $ hisaab, सही / गलत / dono ek candle / tick pehle / समय खत्म / faisle wali candle nahi, candle banawat, high-low, teach + सबक, record + streak + 6 table, replay me future candle nahi). jsdom: tab → chart (37 rect) → BUY $0.25 → nakli bhaav +0.03 → ✅ सही 0:04 + सबक + record; ⚡ पुराना chart → SELL → candles khuli → ⏱ नतीजा; band app ka faisla khulte hi 1-min candles se ✅; koi error nahi.
- SACH: asli phone / asli feed par nahi jaancha. Replay feed ki jitni 1-min candles (pichhle kuch ghante) utne hi pal deta hai.
- Aage (user ke kehne par): spread jodna, 1m chart chip, roz ke 20 sawaal ka "daily test", AI (Gemini) se chart ki likhit jaanch.

## v1.0.25 — 📈 5m RSI(14): 6th confirmation (21 Dec 2026, user)
- User: "5 मिनट की कैंडल पे ही ... 6 बाय के कन्फर्मेशन हो तो ही ऑर्डर हम ले" → 2 sujhav (RSI / VWAP) me se "RSI जोड़ो".
- Pehle user ka niyam: ⚡ card ke 4 hisse + order flow = 5/5 saath (+ confidence 75%+). Ab 6th = RSI.
- `src/pressure.js`: `rsi()` (Wilder, 14), SIRF BAND 5m candles se (chal rahi candle nahi — taaki candle ke beech value na uchhle; MT5 / TradingView jaisa). `rsiOk`: BUY ke saath 50 ≤ RSI ≤ 70, SELL ke saath 30 ≤ RSI ≤ 50; 70+ = बहुत चढ़ चुका, 30- = बहुत गिर चुका (saath nahi). `rsiInfo`, `rsiLine`, `sixCount(p, dir)` (4 hisse v>0.05 / <−0.05 card jaisa + order flow line + RSI; `n5` = purana 5 wala niyam).
- Confidence / 4 hisson ke wazan NAHI badle — RSI alag gate + alag line.
- ⚡ card: BUY/SELL ke neeche bada dabba "✅ 6/6 BUY · सब 6 साथ" (gold chamak) ya "4/6 SELL · साथ नहीं: <kaun>", phir Order flow line, phir "🟢 RSI (5m) 58.3: BUY की तरफ़ (50–70) · ✓ साथ" line. Final card ki ⚡ line me bhi n/6.
- Record (hash body nahi badla): ledger entry `rsi`, `rsk` (साथ/उल्टा, faisle ki disha se), `n6`, `n5`. CSV: "RSI (5m)", "RSI साथ?", "6 में से साथ". 📜 record me 2 naye table: "📈 RSI साथ या उल्टा" aur "⚡ 6/6 बनाम 5/5" (6/6 / 5/5 पर RSI उल्टा / पुराना 5/5 भी नहीं). Paper / ✋ trade: rsi, rsk, n6, n5. MT5 order body: rsi, n6.
- 🤖 AUTO alert: niyam wahi (confidence 75%+ par), sirf text me "· n/6" juda. 6/6 par alert ka niyam nahi badla.
- SACH: filter badhne se trade kam milenge. RSI se faayda hai ya nahi, sirf aane wale demo trades (6/6 vs 5/5 table) batayenge.
- Tests 113 pass (5 naye `tests/rsi.test.mjs`: Wilder StockCharts udaharan, 50–70 / 30–50 seema, band candle wala RSI, 6 ki ginti, record + table + CSV). jsdom: ANALYSIS → card par "n/6" dabba + RSI line, v1.0.25, koi error nahi.

## v1.0.24 — 🔔 screen बंद होने पर भी TONE (21 Dec 2026, user)
- User: "पहले मोबाइल की स्क्रीन बंद होने के बाद भी टोन बजता था। अभी ... सिर्फ स्क्रीन ऑन रहती है तभी टोन बज रहा है" → raasta 1 chuna ("पहला वाला बनाओ").
- Wajah: SAMU FX PRIME web app hai. Screen band = Chrome page ko peeche bhejta: wake lock chhootta, har-second timer dheema (aur kuch der baad page "freeze"), isliye beep nahi.
- Raasta (`src/alerts.js`): AUTO + TONE dono chalu → `bgStart` ek `<audio>` loop chalata hai: 10 sec, 30 Hz, ~−50 dBFS WAV (`silentWav`, blob URL) — phone speaker par sunai nahi deti, par Chrome ke liye "bajta page" (chup seema ~−72 dBFS se upar), isliye page sulata nahi. Media Session: notification bar me "SAMU FX PRIME चालू · 🤖 AUTO + 🔔 TONE · screen बंद में भी" (app icon ke saath). Notification ka ⏸ / ⏹ = TONE बंद.
- Beep ka samay: pehle har second ka setInterval beep bajata tha (peeche chhoot jaata). Ab agle auto ANALYSIS se 35 sec pehle hi saari 30 beep Web Audio ki ghadi par lag jaati hain (`tonePlan` + `ring(style, lvl, at)`), tezi wahi (30–11 / 10–6 / 5–1). TONE / AUTO band, news lock, tone badli = `cancelRings` (aage ki beep turant ruk jaati).
- Band kab: AUTO band, TONE band, notification ⏸, app band (pagehide) → `bgStop` (audio + notification hat jaate). AUTO akela (TONE band) = pehle jaisa, sirf screen on par.
- Dusre app ne awaaz le li (call / YouTube) to peeche wali ruk sakti → timer dabbe me "⚠ screen बंद वाली tone रुकी — app पर एक बार tap करें"; agle tap ya app saamne aane par phir chalu (khud baar-baar nahi, taaki unka gaana na roke).
- Screen band ho to "⚠ Screen-on नहीं मिला" ab nahi dikhta (sirf app saamne ho tab).
- SACH: cloud me asli phone / Chrome nahi, isliye screen-band wala asli nateeja sirf user ke phone par pakka hoga. Battery thodi zyada lagegi (page jaagta rehta). Kuch phone (Xiaomi / Vivo / Oppo battery saver) Chrome ko phir bhi rok sakte — tab Chrome ki battery "Unrestricted / No restrictions" karni hogi.
- Tests 108 pass (3 naye `tests/keepalive.test.mjs`: tonePlan samay + tezi, WAV sahi + dheemi par chup nahi + 5 sec+, AUTO/TONE/pagehide jode).

## v1.0.23 — 📅 EA जाँच: roz ki apne-aap jaanch, "क्या नया" (19 Dec 2026, user)
- User: "हाँ, अपने-आप बनाओ" + "डेली लाइव इसमें अपडेट देखो, कब ऑन हो रहा है, कब स्टॉप हो रहा है, क्या एंट्री रूल है"।
- Engine INVESTOR-ID v1.17.0 me: `daily-watch.yml` din me 4 baar (8 AM, 2 PM, 8 PM, 2 AM IST) watch.json ke khaton ki jaanch → `data/<login>/daily.json`. Password = INVESTOR-ID repo secret `WATCH_PASS_<login>` (user khud; app me password nahi jaata).
- EA जाँच tab: chune khate ke upar "📅 रोज़ की अपने-आप जाँच" card — chalu nahi to secret ke 3 steps + "📅 रोज़ वाली जाँच चालू करें" (daily-watch dispatch `add`); chalu ho to aakhri jaanch ka samay, "क्या नया" lines (EA chalu/band andaaza, naye trades, naya magic/symbol, lot/samay/rule badlav, login fail), pichhle 7 din (khule/band/P&L/chalu samay), "▶ अभी जाँच", "रोज़ वाली जाँच बंद" (`remove`). Login fail par card peela + secret update steps.
- Code: `src/investor.js` → `secretName`, `isWatched`, `watchBody`, `dailyHtml`; `IW.dwf = 'daily-watch.yml'`. `src/app.js` → `ivRoot` (watch.json raw), ivLoad me daily.json + watch.json, `[data-dw]` buttons. Manual scan waisa hi.
- Tests: 105 pass (2 naye: dispatch body me password nahi, card ke 3 haal).
- Baaki: secret WATCH_PASS_268156286 user daalega; pehla asli scheduled run dekhna.

## v1.0.22 — 🕵 EA जाँच: GitHub ki asli galti + 🔑 Token जाँचें (19 Dec 2026, user)
- User ne jaanch dabayi: "⚠ Token को इजाज़त नहीं (403)". Token me Actions + Contents Read and write kiya, phir bhi wahi message; uske paas 2-3 token hain, shak hai app me kaun sa hai.
- Jaancha: INVESTOR-ID me Actions chalu (aaj scheduled runs chale), strategy-scan.yml main par workflow_dispatch ke saath — yaani rok token ki hai. GitHub par 19 Dec ko koi Scan run nahi bana.
- Pehle har 403 par ek fixed line thi, GitHub ka apna message chhupta tha. Ab (`investor.js ghErr`): GitHub ka message + `x-accepted-github-permissions` (mile to) + kya jaanchein: "Only select repositories" me INVESTOR-ID ("Public repositories (read-only)" se sirf padh sakte hain), Actions = Read and write + Update, app me wahi token (Regenerate = naya token yahan bharo), ya bilkul naya token.
- 🔑 Token जाँचें (setup card + error ke neeche): /user (401 = galat / expire, warna khata naam), INVESTOR-ID workflow padhna (403/404 = repo ya Actions ki ijazat nahi), token kahan se (app / Investor Watch) + aakhri 4 akshar. Write ijazat bina dispatch ke jaanch nahi sakte.
- `scanWhy`: "Password decrypt nahi hua" ab "Secret key मेल नहीं खाती (IW_KEY)" batata hai (pehle galti se "investor password galat" bolta); IW_KEY na bana ho to bhi alag line.
- Tests 103 pass; jsdom: 403 -> GitHub message + kadam + Token जाँचें -> "Actions तक पहुँच नहीं".

- ✅ PEHLI ASLI JAANCH (19 Dec 2026, 6:52 PM IST): Exness-MT5Real39 ***286, run 50492547310 success ~7.5 min (MT5 install ~5 min, login + data ~2 min). Yaani INVESTOR-ID v1.15.0 wala start.ini login fix Exness MT5 par chal gaya (19 Nov ke baad pehli safal MT5 jaanch). Nateeja: "Rk Combo" EA, BTCUSDm, 4 magic (222244, 44455 Marksman, 44447 Lancer, 44454 Phantom), sab BUY STOP / SELL STOP breakout pending, 60 trades sirf 12–19 Dec.
- Raaste me seekha: (1) token "…tppC" ke paas INVESTOR-ID Actions sirf Read tha -> 403 "Resource not accessible by personal access token"; naya token dala. (2) App ki secret key IW_KEY se alag thi -> "Password decrypt nahi hua"; user ne IW_KEY nayi value se update ki, wahi app me. Investor Watch app me bhi ab nayi key chahiye.

## v1.0.21 — 🕵 EA जाँच: Investor ID से पूरा ब्योरा, बिना VPS (19 Dec 2026, user)
- User: "नए SAMU FX में एक option ... इन्वेस्टर आईडी पासवर्ड डालता हूँ तो वो किस तरह से चल रहा है इसका पूरा डिटेल्स ... यानी सेम ये मैं फिर बना सकता हूँ" + "पुराने में VPS पे अकाउंट लॉगिन करना पड़ता था ... सिर्फ ऐप पे इन्वेस्टर आईडी पासवर्ड डालूँ तो सब चालू हो जाए".
- Naya nav tab **🕵 EA जाँच** (`#s-inv`, nav ab 5 button). Form: MT5 / MT4, login, server, investor password, "और options" (broker installer link — MT4 me zaroori, InstaForex ek tap; history din, 0 = sab). Button 🔍 जाँच शुरू.
- Engine naya nahi: INVESTOR-ID repo ka **Strategy Scan** workflow (`strategy-scan.yml`, GitHub ki free Windows machine par MT5/MT4 install → investor login → poori history + candles → `scripts/strategy_scan.py`) yahin se `workflow_dispatch` (record 0 = sirf scan). Nateeja `data/<login>/strategy.json` + `scan.json` (INVESTOR-ID main) se padhta hai — token ho to API se (bina CDN cache), warna raw.
- Password: phone me AES-GCM (PBKDF2-SHA256 150000, salt16|iv12|ct) — Investor Watch v1.08 jaisa hi format, workflow ki `mt5_fetch.py decrypt` se khulta hai (Node se encrypt → Python decrypt jaancha). Kahin save nahi, dispatch ke baad field khaali. Login + server + platform hi `sfp_invlist` me.
- Token + secret key: pehle is app ke `sfp_inv`, warna Investor Watch ka `iw_scan` (dono ankushchhajed7-cmd.github.io par = same phone storage) apne aap. Setup card me fields + steps.
- Status: Actions runs (run-name "Scan <login>") har 12 sec — लाइन में / चल रहा है m:ss / पूरी / नहीं हुई + log link. App band karke wapas aao to chalu run phir se dekhta hai (`sfp_invrun`, 60 min tak). Fail par `scan.json` se Hindi wajah (IPC timeout, password, install).
- Report (`src/investor.js buildReport`, sab Hindi): खाते का हाल; har EA magic: तरीका (grid / martingale / single / pending / straddle / hedge), Symbol + BUY/SELL + direction नियम (match %) + filters, entry कब (candle TF, IST घंटे, दिन, gap), lot (start, × / +, auto), grid (gap, कब, समय, max levels, levels की गिनती), TP / SL / trailing / basket target / बंद कैसे हुए, pending, hedge + holding, नतीजा + risk (net, जीत %, PF, DD); **🛠 ये EA दोबारा कैसे बनाएँ** (kadam) + **⚙ Clone EA inputs** (engine ke inputs + Timeframe, TradeHoursIST, TrailLockPoints, UseSL, MaxOpenTrades, MinMinutesBetweenAdds). 📋 पूरा ब्योरा copy.
- "जाँचे गए खाते" chips (20 tak) — dabao to wahi ब्योरा. Pichhli jaanch fail ho to upar ⚠ + pichhli safal report.
- SACH: MT4 (InstaForex) Scan 18 Nov ko asli chala tha. MT5: 19 Nov ke baad Exness / Vantage par IPC timeout (naya MT5 build); INVESTOR-ID v1.15.0 me start.ini login fix likha hai par asli account par abhi tak chala nahi — pehli asli MT5 jaanch batayegi. Capital Nine MT5 19 Nov ko chala tha.
- Tests 102 pass (8 naye: encrypt round-trip, form, dispatch body me password nahi, run pick, Hindi wajah, report ke sab hisse, HTML escape, khaali data). jsdom: tab → setup "अपने आप मिल गए" → dispatch (enc, password nahi) → poll → report + list.

## v1.0.20 — ✓ Order flow me Binance ka ASLI taker data (18 Dec 2026, user)
- User: "हाँ, Binance जोड़ो" (v1.0.19 ke baad). Line wahi EK rahegi; record me andaaza aur asli dono.
- XAU/USD -> Binance USD-M perpetual XAUUSDT, USOIL -> CLUSDT (`pressure.js BN_SYM`). Har ANALYSIS par `data.js binanceKlines`: public `fapi.binance.com/fapi/v1/klines` 1m, limit 8, bina key / account, 4 sec timeout, 5 sec cache.
- `realFlow`: chal rahi 5m candle ki 1-min klines ka taker buy volume / kul volume = asli kharidaar %. 55%+ = BUY, 45%- = SELL, beech = बराबर. Absorption jaanch wahi (dabaav ki taraf Exness bhaav 0.05 ATR bhi na chale = बराबर) — `ofCombine`.
- Binance na mile (net, desh ki rok, browser CORS, 4 sec) ya pair Binance par nahi -> chupchaap andaaza (v1.0.19), wajah `of.err` me.
- Line ke neeche chhota tag: "✓ असली (Binance)" ya "अंदाज़ा" — user dekh sake line kis se bani.
- Record (hash body nahi badla): `ofs` (binance/est), `ofe`+`ofeb` (andaaza), `ofr`+`ofrb` (asli, '' = nahi mila). CSV: "Order flow (line)", "OF अंदाज़ा", "OF असली (Binance)". Trades → 📜 record me do table: andaaza aur asli, फ़ैसले के साथ / उल्टा. Paper / ✋ trade: ofl, ofs, ofe, ofr. MT5 order body: ofl, ofs, ofrb.
- SACH: Binance ka apna market (CME / Exness nahi); bhaav gold / WTI ke saath chalta hai. Cloud se Binance tak jaanch nahi ho saki (proxy rok) — phone par chala ya nahi, tag se pata chalega.
- Tests 94 pass (5 naye); jsdom: Binance mila -> "✓ असली (Binance)" + record ofr; fetch fail -> "अंदाज़ा", ofr ''.

## v1.0.19 — 🟢🔴 Order flow ki EK line ⚡ card me (18 Dec 2026, user)
- User: "सिर्फ एक ही लाइन में, ऑर्डर फ्लो बाय ज़्यादा या सेल ज़्यादा, बाकी सारा डायग्नोसिस इनबिल्ट" + "मुफ़्त वाली अंदाज़ा लाइन परखते हैं". 4/4 + 75% niyam ke upar 5vi jaanch, agle 60 demo trade (US OIL, XAUUSD).
- ⚡ card me BUY / % ke theek neeche ek line: "🟢 Order flow: BUY ज़्यादा" / "🔴 Order flow: SELL ज़्यादा" / "⚪ Order flow: बराबर" (rang wala dabba, 18px bold).
- SACH: Exness MT5 (CFD) feed me asli buyer/seller ginti nahi, aur abhi feed me tick volume bhi nahi (sirf t,o,h,l,c). Isliye ANDAAZA (`pressure.js orderFlow`):
  1) chal rahi 5m candle ki har 1-min candle (bann rahi = live bhaav): delta = (2c − h − l)/(h − l), wazan = range (tick volume aaye to wahi). Kharidaar % = 50 + 50·D. Candle nayi (<2 bar) to pichhli 1-min bhi.
  2) absorption jaanch: dabaav BUY par 5m open se bhaav 0.05 ATR bhi upar nahi = बराबर (SELL ulta). |D| < 0.15 = बराबर.
- Ye "1-min दबाव" point se milta-julta hai (dono candle se bane), par sirf chal rahi candle, wick ginta hai, aur bhaav-saath jaanch karta hai.
- Record: 📜 ledger entry me `ofl` (BUY/SELL/EVEN) + `ofb` (kharidaar %), CSV me "Order flow" column, Trades → 📜 record me "Order flow फ़ैसले के साथ या उल्टा" table. Paper / ✋ trade me `T.ofl`, ⚡ MT5 order body me `ofl`. Hash body badla nahi (purana record juda rehta).
- Feed parser (`data.js barOf`): agar Data Feed EA kabhi bar me 6th field (tick volume) bheje to wazan usi se — abhi EA badla nahi.
- Aage (user ke kehne par hi): VPS Data Feed EA har 1-min me up-tick / down-tick gine (tick rule) to andaaza behtar hoga; asli aggressor data sirf CME futures (GC / CL) feed se.
- Tests 89 pass (7 naye order flow + 1 ledger); jsdom: line ⚡ card me p5top ke neeche, v1.0.19 upar.

## v1.0.18 — 🔔 TONE tez + 5 alag tone (18 Dec 2026, user)
- User: "जो टोन बज रही है उसका आवाज़ थोड़ा सा ज़्यादा चाहिए, और टोन में कुछ वैरायटी… कुछ अलग सी टोन जो ध्यान में आ सके जल्दी".
- Awaaz: sab tone ek master raaste se (DynamicsCompressor + gain 1.0), note ki awaaz 0.22/0.32 se 0.65–0.95 tak. Phone ke media volume par bhi nirbhar.
- 5 tone (`cfg.toneStyle`, yaad rehti, default 🚨 Alarm): 🚨 Alarm (2000 Hz teen tez beep) · 🚓 Siren (700→1700→700 Hz ghoomti) · 🔔 घंटी (ding-dong do sur) · 🪙 Gold (chadhte teen sur) · ⏱ Beep (purani, ab tez).
- Badhti jaldi: 30–11 sec saadhaaran, 10–6 sec oonchi + tez, aakhri 5 sec sabse oonchi + har second do baar.
- Timer dabbe me TONE चालू ho to uske bagal gold chip "🚨 Alarm ›" — dabao to agli tone + turant sunao. TONE बंद = chip chhupi. Button ab chhota "🔔 TONE चालू" (dabba waisa hi patla).
- Tests 81 pass; jsdom: chip 5 tone ghoomti, setting save, 2:00–2:29 har second bajti, aakhri 5 doubli; band -> 0.

## v1.0.17 — timer dabba chhota, "Screen जागती रहेगी" line hatayi (18 Dec 2026, user)
- User: "स्क्रीन जागती रह जाएगी। ये लाइन मिटा के स्क्वायर थोड़ा सा कम कर देना।"
- Sab theek (screen-on mila, news lock nahi) -> dabbe me wo line nahi. Screen jaagti rehne ka kaam waisa hi chalta. Line sirf tab: ⚠ screen-on na mile, ya 🔒 news lock.
- Dabba patla: padding 8->6px, timer pill 30->28px, TONE button 34->30px (12.5px). Baaki sab waisa.
- Tests 81 pass; jsdom: line chhupi, TONE 30 beep waise hi.

## v1.0.16 — 🔔 auto TONE चालू / बंद timer dabbe me (18 Dec 2026, user)
- User: "ऑटो एनालिसिस के स्क्वायर बॉक्स में ही ऑटो टोन ऑन ऑफ… ऑन करूँ तो 30 सेकंड पहले टोन बजते रहना चाहिए… ऑफ रखो तो कुछ नहीं बजेगा".
- Timer dabbe (`.atm`) me baayen neeche button "🔕 TONE बंद" / "🔔 TONE चालू · 30 sec पहले" (chalu = silver mirror). **Yaad rehta** (`cfg.tone`, default band).
- AUTO चालू + TONE चालू -> agle auto ANALYSIS se 30 sec pehle se har second ek beep (1000 Hz); aakhri 5 sec tez (1400 Hz); 0 par ANALYSIS chalta, beep ruk jaata. News lock me nahi bajta. Us 30 sec me timer pill "🔔 m:ss" aur hara chamakta.
- Android: browser pehle tap ke bina awaaz nahi deta — TONE ya AUTO button dabate hi audio unlock + ek test beep.
- Dabba ab ek baar banta hai, har second sirf ankde badalte (button ka tap na chhoote). Seema: app khula aur saamne ho tabhi (AUTO jaisa); phone silent/media volume 0 ho to awaaz nahi.
- Tests 81 pass; jsdom: TONE band -> 0 beep; chalu -> 2:00 se 2:29 tak 30 beep (aakhri 5 tez), setting save; band -> 0.

## v1.0.15 — 🤖 auto ANALYSIS timer bada, bold, highlighted (18 Dec 2026, user)
- User (USOIL screenshot): "एनालिसिस के ऊपर जो टाइमर चल रहा है… समझ में नहीं आ रहा… थोड़ा बड़ा, हाईलाइटेड और बोल्ड करना" — pehli nazar me dikhe.
- Timer ab ek gold-border dabba (`.atm`): baayen "🤖 अगला auto ANALYSIS" (15px bold gold) + neeche chhoti line screen-on / 🔒 news lock; daayen bada **⏱ m:ss** (30px, 900 bold, gold mirror pill, tabular numbers — ankde hilte nahi).
- Aakhri 10 sec: pill hara + chamak (glow). News lock: dabba grey. "पिछला: …" alag line neeche.
- Dono jagah same (⚡ card ke andar aur ANALYSIS ke neeche #autoNote). 360px se patli screen par pill 25px. Baaki screen waisi hi.
- Tests 81 pass.

## v1.0.14 — ek screen me sab: AUTO timer ⚡ card ke andar (17 Dec 2026, user)
- User: timer confidence ke upar card ke andar, upar se hatao; "ये सिर्फ़ अभी का दबाव है…" wala note hatao; TradingView ko dark peela border.
- AUTO chalu + ⚡ card dikhe -> timer (screen-on · agla auto ANALYSIS m:ss · pichhla) card ke andar 📍 pair aur "⚡ पहला जवाब" ke neeche, BUY/% ke upar, patli line (11.5px). Upar wala #autoNote tab chhupa. AUTO band / card nahi -> upar wala hi (pehle jaisa).
- ⚡ card ka neeche wala note para hata diya.
- TradingView box: 2px dark yellow border (#b8860b).
- Tests 81 pass; jsdom: AUTO chalu -> timer card me, upar chhupa; band -> card line chhupi, upar wapas; note gaya.

## v1.0.13 — US30 hataya, 🛢 USOIL joda + 📍 pair ka naam bada (17 Dec 2026, user)
- User: US30 ka analysis kar raha tha par trade US OIL par le raha tha (galti). US30 broker par kam se kam 0.05 lot — "mujhe 0.05 se trade lena hi nahi" -> US30 pair list se hatao, US OIL jodo. Lot seema 0.01 waisi hi (EA v11.18 AppMaxLot + app v1.0.12 rok).
- Pair list: 8 MKTS + **USOIL** (US30 nahi). US30 ka spec rakha taaki purana US30 record / ledger dikhe. Saved pair US30 ho to XAU/USD par.
- USOIL sirf MT5 Data Feed se (US30 jaisa): VPS Data Feed EA ke Pairs me ",USOIL". Broker naam: USOIL / XTIUSD / WTI / USOUSD / WTIUSD / USCRUDE / CRUDE / CL / OIL (feed me jo mile). d 3, pip 0.01, spread andaza 0.04, TradingView TVC:USOIL, news USD, paper pip-value 1 lot = 1000 barrel.
- MT5 order me pair = feed me mila broker naam (`brokerName`) — XTIUSD wale broker par bhi EA sahi symbol pakde (pehle hamesha SPECS.n jaata tha).
- 📍 bada pair tag (gold border) ⚡ card aur final card ke upar; button "🚀 USOIL BUY → MT5"; confirm ki pehli line "📍 PAIR: USOIL — ... (MT5 par yahi pair lagega: XTIUSD)".
- Feed help card ab US30 / USOIL dono ke liye (pair ke naam ke saath).
- Tests 81 pass; jsdom: USOIL (feed key XTIUSD) -> analysis, dono tag, button, confirm, order pair XTIUSD; chips me US30 nahi.

## v1.0.12 — EA ka lot 0.01 se bada ho to app MT5 par bhejta hi nahi (17 Dec 2026, user)
- User: "MT5 ka button dabaya tabhi app me 0.05 lot dikha". Jaanch: app order me lot kabhi nahi bhejta (buildOrder me lot field nahi). App jo lot dikhata hai wo EA ka heartbeat `lot` = EA ka `g_LotInput` (FixedLot ya chart dashboard LOT SIZE +/-, har chart ka apna). Yaani VPS par kisi chart ke PERSONAL FX ka lot 0.05 tha — broker min lot nahi.
- Ab: chuna account ka EA lot 0.01 se bada -> ⛔ alert "नहीं भेजा", order Firebase me jaata hi nahi (⚡ card aur final card dono). Settings MT5 account list me lot laal + "0.01 करें".
- Tests 80 pass; jsdom: lot 0.05 -> alert, 0 PUT; lot 0.01 -> pehle jaisa bhejta, PLACED 0.01.

## v1.0.11 — 🚀 MT5 lot ki chetavni (17 Dec 2026, user "0.05 lot liya, 0.01 lena tha")
- ⚡ card se US30 BUY MARKET DEMO par 0.05 lot par laga. App lot nahi bhejta — lot EA ka (PERSONAL FX). EA fix: Samusignal repo `vps-ea/PERSONAL FX v11.18 - GRID.mq5` (AppMaxLot 0.01, broker min lot se bada ho to SKIP).
- App: confirm me "Lot (EA का): DEMO xxx = 0.0x" (EA heartbeat se); 0.01 se bada -> ⚠; EA v11.18 se purana -> ⚠. MT5 account line me bhi lot.
- PLACED par lot 0.01 se bada -> 👉 ⚠ hint (trade khud sambhalein). SKIP "LOT:" par Hindi wajah (broker min lot / AppMaxLot).
- Tests 80 pass; jsdom: lot 0.05 wale account par confirm chetavni + PLACED 0.05 par hint.

## v1.0.10 — 🚀 MT5 order "nahi laga" ki jaanch: पिछले order list + har status par Hindi hint (17 Dec 2026, user)
- User: "MT5 se PERSONAL FX pe order send kiya but MT5 pe laga nahi, wo bhi dekh lena".
- ☰ और → 🚀 MT5 account card me "पिछले order" (🔄): Firebase `/personalfx/orders` se SAMU FX PRIME ke aakhri 10 order — pair, type, samay, account, status, EA ka msg.
- Har status (dono send box + list) ke neeche "👉" hint: NEW + account offline · NEW 15s se zyada (EA padh nahi raha: Algo Trading / UseAppBridge / Firebase Auth) · usi pair par trade pehle se khula · MaxOpenTrades · symbol nahi mila / AppSymbolSuffix · AllowedSymbolsCSV · spread · daily limit · STALE (10 min) · margin · news · trend · FAILED.
- pagehide listener ab `window.addEventListener` (fix).
- Kuch order khud nahi bhejta; app ka order flow same. Tests 79 pass; jsdom: list me SKIP (pehle se trade) aur galat-account wale order par sahi hint.

## v1.0.9 — 🤖 AUTO चालू / बंद: screen jaagti rahe + har candle 2:30 par apne aap ANALYSIS (17 Dec 2026, user)
- User: "AUTO ON ka button — jab tak on hai screen band nahi hogi, aur auto analysis chale" · "auto analysis tabhi jab screen-on wala option on" · "app band karne ke baad AUTO apne aap off; jab main on karun tabhi chale".
- ANALYSIS ke neeche ek button "🤖 AUTO बंद / चालू" (chalu = silver mirror + chamak). **Kabhi yaad nahi rehta** (localStorage me nahi): app khulte hi BAND; app band / pagehide = BAND + Screen Wake Lock chhoda.
- Chalu par: Screen Wake Lock (`navigator.wakeLock`); app peeche jaake wapas saamne aaye to dobara. Browser me na ho to note me "⚠ screen-on नहीं".
- Har 5m candle ke **2:30** par (UTC 5-min seema se) ek baar apne aap `run(null, true)`; 4:45 ke baad us candle me nahi. Chalu karte waqt candle 2:30 se aage ho to agli candle se. Busy ho to us candle ko chhodta.
- AUTO run me AI jaj (Gemini) nahi chalta (quota bachat). Baaki sab same (record, paper setting, 9 kadam).
- ⚡ 75%+ (barabar nahi) = notify (awaaz + vibrate + notification agar ijazat) + ⚡ card tak scroll + card chamak; kam = note me chupchaap "छोड़ें". News lock = "🔒 नहीं चला".
- Note: "अगला auto ANALYSIS m:ss में" + "पिछला: समय · disha % · 🎯 % · मज़बूत / छोड़ें".
- **MT5 par AUTO kabhi nahi bhejta** — 🚀 button + confirm user khud.
- Seema: sirf jab app khula aur saamne ho. Tests 78 pass; jsdom: chalu → wakeLock → 2:30 par run → alert, usi candle me dobara nahi, 0 order, band → lock release.

## v1.0.8 — ⚡ card ke neeche 🚀 MT5 + 🎯 "trade लेने लायक %" (17 Dec 2026, user)
- User (⚡ card ka screenshot, BUY 78%, 4/5 min, open se 3.9 ATR): "is chart ke neeche hi MT5 ka button, turant trade le sakun" + "MT5 trade ka ek alag % — abhi 100% le sakte ho / 90% / 80%, samay ke hisaab se match".
- **🎯 trade लेने लायक %** (`readiness` in pressure.js, tests): confidence se alag, chhota silver dabba (confidence ke neeche).
  - Samay (candle ke andar, sec tak): 0–1 min 55→80, 1–2 min 80→100, 2–3.5 min 100, 3.5–5 min 100→60.
  - Chaal pehle hi kitni (open se disha me, ATR me): ≤1 ATR ×1; 1–2 ×1→0.85; 2+ = 0.85 − 0.2 har ATR (kam se kam 0.3); candle ulti disha me ×0.8. Barabar dabaav = 0.
  - % = samay × chaal. Label: 90+ "अभी सही समय" (hara), 70–89 "ठीक समय" (sunhara), 50–69 "रुकें / अगली candle" (narangi), <50 "अभी नहीं" (laal) + wajah + "इस candle के m:ss बाकी" (har second).
  - User ka screenshot (≈4 min, 3.9 ATR): ≈40% "अभी नहीं".
  - Ye niyam ka andaaza hai, record se nahi — ⚡ ka apna record banega tab jaanchna.
- **🚀 ⚡ card ke neeche MT5** (`sendP5`): disha = 5m dabaav, **MARKET**, PERSONAL FX (same Firebase raasta, same account niyam: pehla DEMO, REAL sirf chunne par, confirm me 🔴🔴). Confirm me confidence + 🎯 % + "⚠ अभी समय सही नहीं" (<70).
  - Sirf usi 5m candle ke andar (candle badli = button band "फिर ANALYSIS"), news lock me nahi, dabaav barabar = band, ek baar.
  - Body: `src: 'SAMU FX PRIME ⚡5m'`, `conf`, `ready`; sl / tp = 1 ATR (sirf record; EA apne niyam lagata hai). Final card wala 🚀 alag rehta hai (wo Fib/engine ka faisla, LIMIT/STOP bhi). Dono dabaye to EA usi pair par doosra SKIP karega.
- Tests 78 pass. jsdom + nakli Firebase: ⚡ 🚀 → confirm → BUYMARKET DEMO → nakli EA PLACED. Asli VPS par nahi jaancha.

## v1.0.7 — ⚡ 5m दबाव card: har point alag rang + chamak (17 Dec 2026, user)
- User: "5 min candle ke point me jo zaroori point hain, sab alag-alag rang me, dhyaan me aane chahiye · zaroori baaton ki light dim-dim (chamak) · thoda bada dikhe". 
- ⚡ card (p5UI, app.js): bada BUY / SELL (42px) + bada confidence dabba; 75%+ par dono me halki chamak (glow). Confidence bar par 75% ki sunhari lakeer.
- Chamakte nishan (blink): 🔥 "XX% · मज़बूत दबाव" (75%+), ⏳ "N/5 मिनट बीते · candle अभी नई" (2 minute se kam), ⚖ बराबर; aur "N/4 point BUY की तरफ़".
- Har point ka apna rang (baayin patti + bar + naam): चल रही 5m candle sunhara #e9c46a, 1-min दबाव neela #4cc9f0, पिछली 3 candle baingani #b388ff, 5m EMA20 teal #2ec4b6. Faisle se ulta point = laal dashed kinara + blink + "उल्टा". Ab ye points details me chhupe nahi, seedhe dikhte hain.
- Final card ki ⚡ line: saath = hari patti (75%+ par chamak), ulti = laal blink "ध्यान दें ⚠", barabar = grey.
- Phone ki "kam motion" setting on ho to chamak band (prefers-reduced-motion).
- pressure.js: sirf likhawat "मिनट N" → "N मिनट बीते" (hisaab nahi badla).
- Baaki (user ke chunne par): ⚡ ka apna record ($0.50 niyam), har 15 sec live meter, tick volume se BUY / SELL volume (Data Feed EA badalna hoga; asli whale orders ka data retail MT5 me nahi), US30 ki asli table.

## v1.0.6 — 🚀 MT5 पर भेजो chalu · PERSONAL FX (17 Dec 2026, user)
- User (final card ka screenshot, "🔒 MT5 पर भेजना v1.1 में"): "MT5 ka button activate kar dena, PERSONAL FX ke account pe iska trade jaana chahiye". 25 band trade ka intezaar hata diya (user ka faisla).
- `src/mt5.js` (tests/mt5.test.mjs): SAMUSIGNAL AI PATTERN page wala hi raasta — Firebase `/personalfx/orders/<key>` PUT, PERSONAL FX EA (VPS) padhkar MT5 par lagata hai aur `status` (PLACED / FAILED / SKIP / STALE / EXPIRED / REPLACED) + `msg` wapas likhta hai.
  - Body: `{id, pair (SPECS.n: XAUUSD, EURUSD…, US30), type: BUY/SELL + LIMIT/STOP/MARKET, entry (MARKET = 0), live, at, exp: 60, status: NEW, src: 'SAMU FX PRIME', batch 'F…', leg 1, legs 1, sl, tp, q, rec (सच्चा record id), acct}`. Key `-SF…` (20 akshar).
  - `sl` / `tp` sirf record ke liye — EA padhta nahi. Lot, SL / TP, grid / hedge = PERSONAL FX ki chalu Strategy (abhi 6) ke niyam.
  - Bhejte waqt live bhaav: LIMIT / STOP galat taraf ya 0.05R se paas = MARKET (confirm me likha aata hai).
- Sirf button + confirm par jaata hai. Confirm me: pair, disha, type, bhaav, ✅/⚠, account, REAL ho to 🔴🔴 chetavni, "EA ke apne niyam".
  Rok: faisle ka 60 min khatm, news lock, ek faisla ek hi baar (button "🚀 MT5 पर भेजा ✓").
- Account: EA `/personalfx/accounts` me likhta hai (5 min me dikha = online). ☰ और → "🚀 MT5 account" me chunna. Kuch na chuna = pehla online DEMO. REAL sirf khud chunne par.
- Final card par haal: har 3 sec (2 min tak) order padhta hai: "EA का इंतज़ार" → "MT5 पर लगा · #ticket…" / "EA ने नहीं लगाया · wajah". 🔔 alert chalu ho to lagne / na lagne par alert.
- सच्चा record ki entry par `mt5` = bheje order ki key (hash me shamil nahi, kadi nahi tootti).
- EA ki apni rok: 10 min (`AppMaxOrderAgeMin`) se purana = STALE; us pair par trade / grid pehle se = SKIP; AllowedSymbolsCSV me pair nahi = SKIP; LIMIT / STOP 60 min me na bhare = hata deta.
- Tests 77 pass (naye mt5 4). jsdom + nakli Firebase: ANALYSIS → 🚀 → confirm → 1 PUT (DEMO account, BUYLIMIT, rec id) → nakli EA PLACED → card "MT5 पर लगा", dobara dabane par doosra order nahi, Settings me account chunna. Asli VPS / MT5 par nahi jaancha.

## v1.0.5 — 📜 सच्चा record + 🔔 alert (16 Dec 2026, user)
- Kyon: user ne Top 100 forex signal apps ki research ke baad pack 1 chuna ("सच्चा record + alert"). Research: bazaar ke lagbhag kisi app ke paas jaancha hua lamba record nahi; sabse kaam ki cheez = khula record (haar samet) + TP/SL par alert. Report: Claude Doc "Top 100 forex signal apps research और SAMU FX PRIME के नए ideas".
- **📜 सच्चा record** (`src/ledger.js`, pure, tests/ledger.test.mjs): har ANALYSIS ka faisla apne aap darj (paper ki auto setting chahe band ho). localStorage `sfp_ledger`, 3000 entry tak.
  - Mitana nahi: koi ✖ / delete nahi. Har entry par pichhli entry se juda FNV hash (`ph` → `h`); entry badli ya beech se hati to Trades me "✗ कड़ी टूटी".
  - Dobara nahi: usi pair + TF par 15 min me usi disha ka doosra ANALYSIS darj nahi (card par "record में नहीं जोड़ा: X मिनट पहले यही BUY दर्ज है"). Ulti disha = darj + 🔄 "राय पलटी".
  - Nateeja R me, do target alag: r1 = TP1 (1R) hisaab, r2 = TP2 (2R) hisaab, SL dono me wahi. Ek 1-min candle me SL + TP = SL. Pending 60 min = नहीं भरा. Bhar ke 24 ghante = band bhaav (TIME). MFE / MAE R me.
  - Aankde: बंद, जीत %, औसत R (expectancy), कुल R, सबसे बड़ी गिरावट (R), सबसे लंबी लगातार हार, TP2 ka saar; hisse: pair / session (UTC se Asia, London, London+NY, New York, रात) / TF / ✅⚠ / 5m दबाव साथ-उल्टा. ⬇ CSV (Excel) download.
  - Trades page par pehla tab "📜 सच्चा record". Final card par record line ab isi se + "✓ ये फ़ैसला record में दर्ज (#n)".
  - MT5 gate ab: सच्चे record me 25 band trade (pehle "20–25 paper").
- **🔔 Alert** (`src/alerts.js`): ☰ और → Settings → "🔔 Alert" (chalu karte waqt phone se notification ijazat) + "Test alert".
  - Kab: record entry bhari / TP1 / TP2 / SL / 24 ghante / नहीं भरा; ✋ मेरे trade ka TP / SL; news lock khatm.
  - Kaise: service worker `showNotification` (tap = app khule, `notificationclick` in sw.js) + vibrate + chhoti beep + toast. Ek update me ek entry ka sirf aakhri event (fill+TP1+TP2 ek saath = sirf TP2). 26 ghante se purani entry par alert nahi.
  - **Seema (sach)**: candles ka hisaab har minute tabhi hota hai jab app khula ho ya abhi-abhi peeche gaya ho. App poora band = alert nahi. Sachcha background alert ke liye push service chahiye (OneSignal / Firebase Cloud Messaging + VPS se bhejna) — agla kadam, user ka setup chahiye.
- Tests: 73 pass (naye ledger 8). jsdom + nakli Firebase feed par: ANALYSIS → record #1, 1 min baad dobara ANALYSIS = nahi jodha, nakli candles → TP1 +1R / TP2 +2R, alert "TP2 लगा", Trades tab aankde, Test alert. Asli phone par nahi jaancha.

## v1.0.4 — US30 error saaf + VPS ke kadam (16 Dec 2026, user)
- User ne v1.0.3 ka screenshot bheja: US30 par laal error ke neeche Data kadam ka spinner ghoomta reh gaya. Maanga: ye baat perfect saaf ho.
- Error par ab spinner rukta hai: chalta kadam ✗ (chhoti wajah), baaki kadam halke "रुका".
- US30 error ab wajah dhoondhta hai (`feedDiag` in data.js) aur alag help card dikhata hai:
  feed me US30 nahi → VPS par Data Feed EA ke `Pairs` me `,US30` jodne ke kadam + puri Pairs line + 📋 copy button;
  Firebase 401/403 → ☰ और → Keys → Firebase Auth kadam; EA band → Algo Trading / EA chalu kadam.
- Broker par alag naam: EA `Pairs` me jo naam likha wahi feed key banti hai. App US30 ke liye ye naam bhi dhoondhta hai: US30, WS30, DJ30, DJI30, USA30, DOW30, US30CASH, DJI (`ALIAS` in data.js).
  EA (SamuSignal Data Feed v1.01) `SymbolSuffix` khaali ho to broker ka koi bhi naam jo US30 se shuru ho (US30m, US30.cash, US30Cash) khud dhoond leta hai; na mile to Experts log me `NAHI MILE: US30`.
- Default Pairs line + US30 (EA v1.01 default ke aakhir me): `EURUSD,…,XAUUSD,BTCUSD,US30`.
- VPS par change Ankush khud karte hain (Claude ki VPS tak pahunch nahi).

## v1.0.3 — ⚡ पहला जवाब: 5 मिनट candle BUY या SELL + confidence, और US30 (16 Dec 2026, user)
- User: "US30 pair bhi analysis ke liye" + "analysis me pehla diagnosis 5 min candle par abhi BUY sahi ya SELL, pressure kis ka zyada, confidence score; wahan se phir baaki analysis".
- ANALYSIS ab 9 kadam: Data → **⚡ 5 मिनट: BUY या SELL** → haalat → khatra → 10 engine → pattern → entry zone → order type → AI jaj.
  Pehla jawab alag bada card (BUY / SELL / barabar + confidence % bar + "kis aadhar par").
- `src/pressure.js` (pure, tests/pressure.test.mjs): 4 hisse — chal rahi 5m candle (gold: asli table `data/scalp-prob.json`, Exness gold M1 19,944 candle;
  baaki: ATR se) 0.35 · pichhli 10 band 1-min candle ka dabaav 0.30 · pichhli 3 band 5m candle 0.15 · 5m EMA20 0.20. Confidence = 50 + 50 × |jod| (50–95). |jod| < 0.1 = "barabar".
  Sach card par likha: purane gold record me 5m candle ke rang ke baad aage ki chaal ~50% — sirf abhi ka dabaav.
- Final faisle me ⚡ 5m dabaav ek chhoti raay (confidence 70%+ = wazan 0.75, warna 0.4; barabar = nahi) + checklist line (saath / ulta). Final card par alag line.
- **US30**: pair chips me (XAU + 7 major + US30). Data sirf MT5 feed se — TwelveData free me index nahi. VPS Data Feed EA ke `Pairs` input me `US30` jodna (EA US30m jaisa naam khud dhoondhta hai).
  TradingView: OANDA:US30USD / FOREXCOM:DJI / PEPPERSTONE:US30. News lock: US30 = USD news. Spread record ke liye 2 point. Pattern ka Backtest Lab record US30 ka nahi (record nahi dikhega).

## v1.0.2 — 📈 TradingView live chart + Firebase Auth / keys code (16 Dec 2026, user)
- User (live app ka screenshot): "yahan TradingView ka auto chart aana chahiye, setting karke ANALYSIS dabaunga".
- Analysis page par khaali chart ki jagah TradingView advanced chart (430px, pair + TF chips ke saath badalta, symbol badalna band taaki ANALYSIS wahi pair dekhe).
  Settings: chart ka data OANDA / FOREXCOM / PEPPERSTONE (default OANDA). ANALYSIS ke baad Entry / SL / TP lines wala chhota chart FINAL card ke andar.
- Live app me "calendar HTTP 401" + "feed बंद" = Firebase Auth (secret) is browser me nahi mila. ☰ और → Keys: naya "Firebase Auth" field + purane app ka
  keys code (SAI1:… / #keys=… / JSON) paste; link me #keys= ho to apne aap. Keys list me Firebase Auth ka haal. samu_* JSON na ho to seedha text bhi padhta hai.

## v1.0.1 — naya app logo: silver + pink mirror (16 Dec 2026, user)
- User (install screen ka screenshot, generic "S" dikh raha tha): "logo perfect banao" → "silver aur pink finishing… baaki app silver + gold hain, thoda alag dikhe; sirf mirror finishing".
- Naya logo: kaala background, pink mirror frame + "FX" pink mirror serif, upar "SAMU", neeche silver mirror patti par "PRIME", peeche halki rising candles.
  Files: icon-192 / icon-512 (any, gol kone), icon-maskable-192 / -512 (poora background, design 82% safe zone me), apple-touch-icon (180), favicon (32).
- manifest: `id`, har icon ka `purpose` (any / maskable), maskable 192 bhi. Header me ab yahi logo. SW SHELL me naye icon.
- App ka baaki rang (gold buttons) abhi waisa hi.
- manifest me 'any' icon aakhir me — APK Factory sabse bada aakhri icon uthata hai, isliye APK me frame wala logo aata hai.
- Phone par naya icon: purana install hata ke dobara install (Android purana icon yaad rakhta hai).

## v1.0.0 — pehla hissa: EK ANALYSIS + news lock + paper + ✋ लिया + 📸 screenshot (16 Dec 2026, user "हाँ, build शुरू करो")
- Kyon: SAMUSIGNAL AI (v1.50.0) me 13 page / tool ho gaye the — 4 jagah voting (Council, BUY ya SELL, AGENT, purana 50 agent), 5 alag paper hisaab,
  4 alag MT5 raaste. User: "ek analysis button par sab, ek final trade". Design + preview: claude.ai artifact "SAMU FX PRIME preview".
- Naam user ne chuna: SAMU FX PRIME. Repo naya; purana SAMUSIGNAL AI waisa hi chalta rahega (kuch nahi badla).
- **Pipeline** (`src/pipeline.js`, pure): votes = Fib engine (Grade A 2 / B 1.5 / C 0.75) + 10 engine (record ok 1.5 / kamzor 1 / kam data 0.75)
  + Pattern (record ok 1.5 / kamzor 0.5 / nahi 0.3) + 📸 screenshot (1, Grade C 0.5). Disha = wazan ka jod. Hamesha EK trade (**WAIT nahi** — user).
  Plan: disha Fib engine wali = Smart Order (LIMIT / STOP / MARKET); warna 10 engine LIMIT; warna pattern. `fixPlan`: galat taraf LIMIT / STOP = MARKET. TP1 1R, TP2 2R, 60 min.
  ✅ PAKKA: koi raay ulti nahi + record wala niyam saath + Grade A/B + chaal normal + news calendar mila (ya saari checklist ✓). Baaki ⚠ KAMZOR.
- **📰 News lock** (`src/news.js`, user): High news se 30 min pehle se 30 min baad tak ANALYSIS + 📸 band, countdown + news ka naam; lagaatar news = lock aage tak.
  Calendar: `/feed/news/cal` (SamuSignal News Pusher EA, VPS). Calendar na mile = lock nahi, peeli chetavni + checklist ✗.
  ⚠ News Pusher ka input `Currencies` default sirf "USD" — EUR / GBP / JPY ki news ke liye EA input me `USD,EUR,GBP,JPY,CHF,CAD,AUD,NZD` dena.
- Engine purane app se copy (badle nahi): `engine.js` (analyze + smartOrder), `agentrules.js` (AGENT v1.2), `patternrules.js` (PATTERN v1.4.1) + `data/pattern-stats.json`, `ai.js` (+ naya `aiJudge`, 7 Gemini sawaal ki jagah 1).
- `data.js`: localStorage `sfp_*`. Keys kram: is app ki Settings (`sfp_ov`) → purane SAMUSIGNAL AI ki Settings (`sai_ov`) → SamuSignal (`samu_*`). Firebase URL purane jaisa (code me).
- UI: Analysis (pair 8: XAU + 7 major, TF 5m / 15m / 1H; Fib engine hamesha 15m + 1H) · Trades (Paper / ✋ मेरे, stats, ✖ band, Engine Report Card) · Gold (Gold Killer + AI Gold link) · और (Copy link, Settings, Keys, Data).
- Paper: patternrules `newTrade / feedTrade` (PENDING → bhara → TP1 / SL; ek candle me dono = SL; 60 min na bhare = nahi bhara; 24 ghante = TIME). ✋ लिया = MARKET, user ka bhaav + lot, wahi doori ka SL / TP.
- 🚀 MT5: button dikhta hai par **band** (v1.1). Koi order nahi jaata.
- Version upar + ⟳ Refresh (SW update + cache saaf + reload). Header: gold + silver mirror.
- Tests: pipeline 5 + news 6 + engine / agent / pattern (purane) = 61 pass. jsdom + nakli Firebase par poora ANALYSIS, paper, Trades, Keys, news lock jaancha (asli phone par nahi).

### Baaki (pending)
- Repo **private** bana (yahan se public nahi ban sakta). GitHub Pages ke liye user: Settings → General → Danger Zone → Change visibility → Public, phir Settings → Pages → main / root.
- ~~v1.1: 🚀 MT5~~ — v1.0.6 me ho gaya (user ne 17 Dec ko pehle hi chalu karwaya).
- Background push alert (OneSignal / FCM) — app band ho tab bhi alert. User ka setup chahiye.
- Research ke baaki pack: Risk box (lot calculator 3 risk star, TP3 + break-even, 'kab galat' line, ulti raay par rok) aur Saare pair (sambhavit range card, currency strength heat map, top 3).
- "Saare pair dekho" (Scan ka top 3) — agla hissa.
- SAMU Backtest Lab me poori pipeline ka backtest (abhi 10 engine ka record sirf ~250 candle ka).
- Spread check (feed ka `sp` kis unit me hai, pakka karke).
