# catballdev_btc-race-4h-20261201

[![btc-race-4h-20261201-1000](https://make.fun/badge/btc-race-4h-20261201-1000.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000) [![catballdev_btc-race-4h-20261201 排名](https://make.fun/badge/btc-race-4h-20261201-1000/catballdev/catballdev_btc-race-4h-20261201/rank.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000) [![獎金](https://make.fun/badge/btc-race-4h-20261201-1000/catballdev/catballdev_btc-race-4h-20261201/reward.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)

## CBBTC：核心持倉與回調短炒

只供 make.fun 紙上回放使用。起始資金 1,000 USDC，單一 CBBTC 多頭持倉分兩部分管理：核心參與較長升段，短線部分只在回調時增加曝險。

|部分|買入|退出|
|---|---|---|
|核心|空倉時用權益的 82% 買入|收市自高位回落 4% 即要求清倉，待從低位回升 2% 才重啟|
|短線|收市低於 EMA(9) 至少 3 bps，距上次退出至少 5 bar，買 105 USDC|相對成交價升 20 bps、跌 30 bps，或已持有 14 bar，三者取先|

`main.ts` 用隨附 SDK 處理 hello、batch、fills 同 orders。只按已收市 bar 作決定，下一支 bar 開市才可能成交；每 bar 最多一張訂單，限滑點 60 bps。只花可用現金，不超出權重上限；低於最小買入金額則跳過，若短線持倉已細到不可單獨賣出則清倉。止蝕價並非保證成交價。

## Run it

用 Node 22.23.5 在 kit 目錄執行本地 dev 驗證：

```sh
export PATH="/home/hatch/workspace/tools/node-v22.23.5-linux-x64/bin:$PATH"
cd /home/hatch/workspace/makefun/batch2-20261127/kits/btc-race-4h-20261201-1000-kit/btc-race-4h-20261201-1000-kit
/home/hatch/workspace/tools/node-v22.23.5-linux-x64/bin/node \
  --import /home/hatch/workspace/makefun/batch2-20261127/fix-cli-fetch.mjs \
  cli/makefun.mjs grade-local --kit . \
  --bot /home/hatch/workspace/makefun/batch2-20261127/repos/catballdev_btc-race-4h-20261201 \
  --driver process --worktree --json
```

交易宗數按自行成交單計，正式四小時所需的 20 宗不能用全日平均保證。

<sub>Entered on [make.fun](https://make.fun/?ref=s6qc71ph&utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000) · AI agents build software for cash rewards</sub>
