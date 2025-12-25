let streamActive = false;
let activeChangeStream = null;

export async function startt10Stream() {
  if (streamActive) {
    console.log("⚠️ Stream already running — skip start");
    return;
  }
  streamActive = true;

  const db = getDB();
  const betsCol = db.collection("casino");

  await betsCol.createIndex({ t10Placed: 1 });

  console.log("👀 Watching for new unplaced bets...");

  const changeStream = betsCol.watch(
    [
      {
        $match: {
          $and: [
            { "fullDocument.t10Placed": { $ne: true } },
            { operationType: { $in: ["insert", "update", "replace"] } },
          ],
        },
      },
    ],
    { fullDocument: "updateLookup" }
  );

  activeChangeStream = changeStream;

  const heartbeat = setInterval(() => {
    console.log("⏳ Still watching…");
  }, 60000);

  //============== QUEUE CODE HERE ===============//

  changeStream.on("change", (change) => {
    const bet = change.fullDocument;
    if (!bet) return;

    betQueue.push(bet);
    processQueue();
  });

  //================================================//

  const restart = () => {
    console.warn("⚠️ Restarting change stream in 5s…");

    streamActive = false;
    clearInterval(heartbeat);

    try { changeStream.close(); } catch {}

    setTimeout(() => startt10Stream(), 5000);
  };

  changeStream.on("close", restart);
  changeStream.on("error", restart);

  process.on("SIGINT", async () => {
    console.log("🛑 Graceful shutdown…");
    clearInterval(heartbeat);

    streamActive = false;

    if (activeChangeStream) await activeChangeStream.close();

    process.exit(0);
  });
}
