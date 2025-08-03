export default async function handler(req, res) {
  try {
    const cg = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,pax-gold&vs_currencies=usd&include_24hr_change=true");
    const cgData = await cg.json();

    const fetchYahoo = async (symbol) => {
      try {
        const r = await fetch(`https://query1.finance.yahoo.com/v7/finance/quote?symbols=${symbol}`);
        const j = await r.json();
        const q = j.quoteResponse.result[0];
        return q ? { price: q.regularMarketPrice, change: q.regularMarketChangePercent } : null;
      } catch { return null; }
    };

    const oilData = await fetchYahoo("CL=F");
    const spData = await fetchYahoo("^GSPC");

    res.status(200).json({
      bitcoin: cgData.bitcoin ? { price: cgData.bitcoin.usd, change: cgData.bitcoin.usd_24h_change } : { price: 42000, change: 0.5 },
      paxg: cgData["pax-gold"] ? { price: cgData["pax-gold"].usd, change: cgData["pax-gold"].usd_24h_change } : { price: 1950, change: 0.2 },
      oil: oilData || { price: 85, change: 0.4 },
      sp500: spData || { price: 4300, change: -0.3 },
    });
  } catch (err) {
    console.error("API Error:", err);
    res.status(200).json({
      bitcoin: { price: 42000, change: 0.5 },
      paxg: { price: 1950, change: 0.2 },
      oil: { price: 85, change: 0.4 },
      sp500: { price: 4300, change: -0.3 },
    });
  }
}
