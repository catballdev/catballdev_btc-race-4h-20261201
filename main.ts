import { runBars } from './vendor/makefun-bars.ts';

const CORE_PERCENT = 82n, CLIP = 105_000_000n;
const DIP = 3, TAKE = 20, STOP = 30, LIFE = 14, REST = 5;
let mean = 0, crest = 0, trough = 0, paused = false;
let sleeve = 0n, basis = 0, opened = 0, lastExit = -REST;

await runBars({
  onBatch(state, batch) {
    for (const f of batch.fills) {
      if (f.status !== 'filled') continue;
      if (f.client_id.startsWith('dip-')) {
        sleeve = BigInt(f.qty);
        basis = Number(f.price);
        opened = batch.seq;
      } else if (f.side === 'sell') {
        sleeve = 0n;
        lastExit = batch.seq;
      }
    }
    const b = batch.bars.find(x => x.symbol === 'CBBTC');
    if (!b) return [];
    const p = Number(b.c);
    if (!Number.isFinite(p) || p <= 0) {
      console.error(`Skipping bar ${batch.seq}: invalid close`);
      return [];
    }
    mean = mean ? mean + 0.2 * (p - mean) : p;
    if (state.warmingUp) return [];

    const symbol = b.symbol, held = state.positions.get(symbol);
    const sell = (qty: bigint) => [{ side: 'sell' as const, symbol, qty, max_slippage_bps: 60 }];
    const buy = (tag: string, amount: bigint) => {
      const budget = [amount, state.cash, state.weightRoom(symbol)].reduce((a,b) => a < b ? a : b);
      return budget < BigInt(state.hello.fees.min_notional_quote_units) ? [] : [{
        side: 'buy' as const, symbol, notional_quote_units: budget,
        client_id: `${tag}-${batch.seq}`, max_slippage_bps: 60,
      }];
    };
    if (paused) {
      trough = Math.min(trough, p);
      if (held) return sell(held.qty); // retry a rejected protective exit
      if (p < trough * 1.02) return [];
      paused = false;
    }
    if (!held) {
      crest = p;
      return buy('core', state.equity * CORE_PERCENT / 100n);
    }
    crest = Math.max(crest, p);
    if (p <= crest * 0.96) {
      paused = true;
      trough = p;
      return sell(held.qty);
    }
    if (sleeve) {
      const move = (p / basis - 1) * 10_000;
      if (move >= TAKE || move <= -STOP || batch.seq - opened >= LIFE) {
        const min = BigInt(state.hello.fees.min_notional_quote_units);
        return sell(state.value(symbol, sleeve) >= min ? sleeve : held.qty);
      }
    } else if (batch.seq - lastExit >= REST && p <= mean * (1 - DIP / 10_000)) {
      return buy('dip', CLIP);
    }
    return [];
  },
});
