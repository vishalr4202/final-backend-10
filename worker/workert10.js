// import { connect } from "../db/mongo.js";
import { placeOrder } from "../controller/orderController.js";
import { getDB } from "../db/mongo.js";


let streamActive = false;
export async function startt10Stream() {
    if (streamActive) {
    console.log("⚠️ Stream already running — skip start");
    return;
  }
  streamActive = true;
  const db = getDB();
  const betsCol = db.collection("casino");

  // Ensure fast lookups if you query manually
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
  { fullDocument: "updateLookup" } // ensures fullDocument is populated on updates
);

  // Heartbeat log to confirm it’s still active
  const heartbeat = setInterval(() => {
    console.log("⏳ Still watching for unplaced bets...");
  }, 60000); // every 60s

  // Handle new bets
  // changeStream.on("change", async (change) => {
  //   const bet = change.fullDocument;
  //   if (!bet) return;

  //   console.log("⚡ New bet detected:", bet._id);

  //   try {
  //     const result = await placeOrder(bet);
  //   //   console.log(result,"result")
  //     await betsCol.updateOne(
  //       { _id: bet._id },
  //       { $set: { t10Placed: true, success: result?.meta.status === true } }
  //     );
  //     console.log(`✅ Bet ${bet._id} processed successfully`);
  //   } catch (err) {
  //     console.error(`❌ Betfair API failed for ${bet._id}:`, err.message);
  //     await betsCol.updateOne(
  //       { _id: bet._id },
  //       { $set: { t10Placed: true, success: false } }
  //     );
  //   }
  // });


// function sleep(ms) {
//   return new Promise(resolve => setTimeout(resolve, ms));
// }

//   changeStream.on("change", async (change) => {
//   const bet = change.fullDocument;
//   if (!bet) return;

//   console.log("⚡ New bet detected:", bet._id);

//   try {
//     await sleep(1200);
//     const result = await placeOrder(bet);
    
//     // Determine success based on event type
//     let success = false;

//     if (bet.eventName === "20-20 TEEN PATTI") {
//       console.log(result,"asda")
//       success = result?.meta?.status === true;
//     } else if (bet.eventName === "20-20 DRAGON TIGER") {
//       // For Dragon Tiger, both selected and tie bets must succeed
//       success = result?.selectedResult?.meta?.status === true &&
//                 result?.tieResult?.meta?.status === true;
//     }

//     await betsCol.updateOne(
//       { _id: bet._id },
//       { $set: { t10Placed: true, success:success } }
//     );

//     console.log(`✅ Bet ${bet._id} processed successfully`);

//   } catch (err) {
//     console.error(`❌ Betfair API failed for ${bet._id}:`, err.message);
//     await betsCol.updateOne(
//       { _id: bet._id },
//       { $set: { t10Placed: true, success: false } }
//     );
//   }
// });



const betQueue = [];
let processing = false;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function processQueue() {
  if (processing || betQueue.length === 0) return;
  processing = true;

  while (betQueue.length > 0) {
    const bet = betQueue.shift();

    try {
      const result = await placeOrder(bet);

      let success = false;
      if (bet.eventName === "20-20 TEEN PATTI") {
        success = result?.meta?.status === true;
      } else if (bet.eventName === "20-20 DRAGON TIGER") {
        success = result?.selectedResult?.meta?.status === true
        //  && result?.tieResult?.meta?.status === true;
      }
      else if(bet.eventName === "1DAY TEEN PATTI"){
        success = result?.meta?.status === true;
      }

      await betsCol.updateOne(
        { _id: bet._id },
        { $set: { t10Placed: true, success } }
      );

      console.log(`✅ Bet ${bet._id} processed successfully`);
    } catch (err) {
      console.error(`❌ Betfair API failed for ${bet._id}:`, err.message);
      await betsCol.updateOne(
        { _id: bet._id },
        { $set: { t10Placed: true, success: false } }
      );
    }

    // Delay between bets to avoid "too soon" errors
    await sleep(1200); // 1.2 seconds
  }

  processing = false;
}

changeStream.on("change", (change) => {
  const bet = change.fullDocument;
  if (!bet) return;

  betQueue.push(bet);
  processQueue();
});



  // Log resume tokens to confirm the stream is live
  changeStream.on("resumeTokenChanged", () => {
    console.log("🔁 Change stream active (resume token updated).");
  });

  // Handle MongoDB disconnects or network issues
  changeStream.on("close", () => {
    console.warn("⚠️ Change stream closed — reconnecting in 5s...");
        streamActive = false;
    clearInterval(heartbeat);
        try { changeStream.close(); } catch {}
    setTimeout(() => startt10Stream(), 5000);
  });

  changeStream.on("error", (err) => {
    console.error("💥 Change stream error:", err);
      streamActive = false;
    clearInterval(heartbeat);
    try {
      changeStream.close();
    } catch {}
    setTimeout(() => startt10Stream(), 5000);
  });

  // Graceful shutdown on Ctrl+C or process stop
  process.on("SIGINT", async () => {
    console.log("🛑 Gracefully shutting down change stream...");
    streamActive = false;
    clearInterval(heartbeat);
    await changeStream.close();
    process.exit(0);
  });
}


