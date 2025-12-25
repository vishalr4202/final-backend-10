import crypto from "crypto";
import fs from "fs/promises";
import { fetcher } from "../helper/fetcher.js";
import { getDB } from "../db/mongo.js";

const BETLIST_URL = "https://ag.t10exchange.com/ag/exchange/betlist/getMasterBetList";
const COLLECTION = "casino";

// --- Deterministic unique ID generator ---
const generateBetId = (bet) => {
  const data = `${bet.userName}|${bet.selectionName}|${bet.oddsPrice}|${bet.stake}|${bet.createdAt}`;
  return crypto.createHash("md5").update(data).digest("hex");
};

export const T10Betlist = async (req, res) => {
  try {
    const authData = await fs.readFile("auth.json", "utf-8");
    const { accessToken, tokenType } = JSON.parse(authData);

    const date = new Date();
    // const day = date.toISOString().split("T")[0];
    // const startDate = `${day}T00:00:00+05:30`;
    // const endDate = `${day}T23:59:59+05:30`;

    // local yyyy-mm-dd
const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  .toISOString()
  .split("T")[0];

const startDate = `${offsetDate}T00:00:00+05:30`;
const endDate   = `${offsetDate}T23:59:59+05:30`;

console.log(startDate);
console.log(endDate);

    const body = { 
      "draw": 2, 
      "columns": [
        { "data": "userName", "name": "", "searchable": true, "orderable": true, "search": { "value": "", "regex": false } },
        { "data": "sportName", "name": "", "searchable": true, "orderable": true, "search": { "value": "", "regex": false } }, 
        { "data": "eventName", "name": "", "searchable": true, "orderable": true, "search": { "value": "", "regex": false } }, 
        { "data": "selectionName", "name": "", "searchable": true, "orderable": true, "search": { "value": "", "regex": false } }, 
        { "data": "type", "name": "", "searchable": true, "orderable": true, "search": { "value": "", "regex": false } }, 
        { "data": "oddsPrice", "name": "", "searchable": true, "orderable": true, "search": { "value": "", "regex": false } }, 
        { "data": "stake", "name": "", "searchable": true, "orderable": true, "search": { "value": "", "regex": false } }, 
        { "data": "createdAt", "name": "", "searchable": true, "orderable": true, "search": { "value": "", "regex": false } }, 
        { "data": "updatedAt", "name": "", "searchable": true, "orderable": true, "search": { "value": "", "regex": false } }
      ], 
      "order": [{ "column": 0, "dir": "desc" }],
       "start": 0, 
       "length": 1000, 
       "search": { "value": "", "regex": false }, 
       "startDate": startDate, 
       "endDate": endDate, 
       "type": "unsettle", 
       "sportId": "66102", 
       "dataSource": "" 
      }

    console.log(`⏰ Fetching bets for: ${startDate} → ${endDate}`);

    const betDataReq = await fetcher(BETLIST_URL, "POST", body, {
      Authorization: `${tokenType} ${accessToken}`,
    });

    if(betDataReq?.response?.status === 401){
      res.status(betDataReq?.response?.status).send({ message:betDataReq?.response?.statusText });
      return;
    }
    const fetched = betDataReq?.response?.data?.original?.data || [];
    console.log(`📥 Total fetched: ${fetched.length}`);

    const filtered = fetched.filter(
      (b) =>
        b.marketName === "WINNER" &&
        ["20-20 TEEN PATTI","20-20 DRAGON TIGER","1DAY DRAGON TIGER","1DAY TEEN PATTI"].includes(b.eventName) && b.stake >= 1000 && b.userName !== "roney88"
    );

    // const filtered = fetched
    console.log(`🎯 Filtered bets: ${filtered.length}`);

    if (!filtered.length) {
      const db = getDB();
      const collection = db.collection(COLLECTION);
      const all = await collection.find({}).sort({ matchedTime: -1 }).toArray();
      return res.status(200).send({ inserted: 0, total: all.length, data: all });
    }

    const db = getDB();
    const collection = db.collection(COLLECTION);

    // Ensure index exists once (unique betId)
    await collection.createIndex({ betId: 1 }, { unique: true });
    const betsToInsert = filtered.map((b) => ({ ...b, betId: generateBetId(b) }));

    // ✅ Bulk insert, ignore duplicates
    const result = await collection
      .insertMany(betsToInsert, { ordered: false })
      .catch((err) => {
        if (err.code === 11000) return { insertedCount: err.result?.nInserted || 0 };
        throw err;
      });

    const insertedCount = result.insertedCount || 0;

    console.log(
      insertedCount
        ? `✅ Inserted ${insertedCount} new bet(s)`
        : "ℹ️ No new bets to insert"
    );

    const allBets = await collection.find({}).sort({ matchedTime: -1 }).toArray();
    res.status(200).send({ inserted: insertedCount, total: allBets.length, data: allBets });
  } catch (err) {
    console.error("❌ Error in T10Betlist:", err);
    res.status(500).send({ error: "Failed to fetch or update bets." });
  }
};


