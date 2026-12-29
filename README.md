# SAMU FX PRIME

SAMUSIGNAL AI ka saral naya roop — **ek 🔍 ANALYSIS button, ek final trade.**

- **8 kadam:** Data → bazaar ki haalat → khatra (news / chaal) → 10 engine vote → Pattern → Fib entry zone → Order type (LIMIT / STOP / MARKET) → AI jaj → **EK faisla**: BUY / SELL, Entry, SL, TP1 (1R), TP2 (2R), ✅ pakka / ⚠ kamzor, checklist, asli record.
- **📰 News lock:** badi (High) news se 30 min pehle aur 30 min baad ANALYSIS band (MT5 calendar, Firebase `/feed/news/cal`).
- **📸 Screenshot:** chart ki photo se Gemini raay, phir wahi 8 kadam (bhaav hamesha live data se).
- **📝 Paper** (har ANALYSIS apne aap) + **✋ मैंने ट्रेड लिया** — nateeja 1-min candles se.
- **🚀 MT5:** v1.1 me (pehle 20–25 paper trade).
- **🕵 EA जाँच (v1.0.21):** investor login + password + server → INVESTOR-ID ka Strategy Scan (GitHub Windows, bina VPS) → poora Hindi ब्योरा + "EA दोबारा कैसे बनाएँ" + clone inputs. Password phone me encrypt, kahin save nahi.
- **📅 रोज़ की अपने-आप जाँच (v1.0.23):** EA जाँच tab से khata chalu karo → INVESTOR-ID Daily Watch din me 4 baar khud jaanch karta hai → "क्या नया" (EA kab chalu / band, naye trades, rule badlav, login fail). Password sirf INVESTOR-ID ke secret `WATCH_PASS_<login>` me.
- **⚡ 6 confirmation (v1.0.25):** 5m card par 4 hisse + Order flow + **RSI(14) 5m** (BUY 50–70, SELL 30–50, sirf band candles) → "✅ 6/6 BUY" dabba. Record me RSI + 6/6 bana 5/5 table.
- **💧 Order Flow · BTC 5m (v1.1.14):** 5m candle ke pehle minute par 5 check (flow, trend, volume, bhaav, jagah) → BUY / SELL / WAIT. ANALYSIS, AUTO, TONE. Data Binance BTCUSDT (bina key). Paper record apne aap; MT5 sirf DEMO (PERSONAL FX v11.33+ Strategy 9).
- Gold Killer, AI Gold, Copy — alag, SAMUSIGNAL AI me hi (link).
- **📈 Exness chart (v1.1.11):** Chart नंबर 1 me Exness | TradingView switch — Exness = VPS ke Exness MT5 ka Data Feed EA (Firebase `/feed`) ki 5m candles + bid / ask / spread se app ka apna chart.
- Data: MT5 Data Feed (Firebase `/feed`, Exness) → na mile to TwelveData. Keys isi phone se apne aap (SAMUSIGNAL AI / SamuSignal). Koi key repo me nahi.

Signal analysis hai, guarantee nahi. Trading me jokhim hai.

`npm test` — pipeline, news lock, engine, 10 engine, pattern tests.
