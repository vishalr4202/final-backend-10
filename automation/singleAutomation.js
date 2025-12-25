// const STATE_FILE = "roundState.json";

// let browser, page;
// let lastRoundId = null;


// //------------------------------------------------------
// // INIT STATE FILE
// //------------------------------------------------------
// if (!fs.existsSync(STATE_FILE)) {
//     fs.writeFileSync(STATE_FILE, JSON.stringify({ roundId: null }, null, 2));
// }

// const wait = ms => new Promise(res => setTimeout(res, ms));


// //------------------------------------------------------
// // SAFE SELECTOR (NO INFINITE HANGS)
// //------------------------------------------------------
// async function waitForSafe(page, selector, timeout = 8000) {
//     try {
//         return await page.waitForSelector(selector, { timeout });
//     } catch {
//         return null;
//     }
// }


// //------------------------------------------------------
// // CHECK IF PAGE IS ALIVE
// //------------------------------------------------------
// async function pageIsAlive() {
//     try {
//         await page.title();
//         return true;
//     } catch {
//         return false;
//     }
// }


// //------------------------------------------------------
// // LOGIN FLOW
// //------------------------------------------------------
// async function loginFlow() {
//     console.log("➡ Opening login page...");

//     await page.goto("https://t10exchange.com/login", {
//         waitUntil: "networkidle2",
//         timeout: 30000,
//     });

//     console.log("➡ Typing login...");
//     await waitForSafe(page, "#userName");

//     await page.type("#userName", "roney88");
//     await page.type("#password", "abcd12345");
//     await page.click(".loginBtn");

//     await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 25000 })
//         .catch(() => {});

//     console.log("✔ Logged in, opening casino...");

//     // Click Live Casino
//     await waitForSafe(page, "a.navbar-item");

//     await page.evaluate(() => {
//         const links = [...document.querySelectorAll("a.navbar-item")];
//         const target = links.find(a => a.innerText.trim() === "Live Casino");
//         if (target) target.click();
//     });

//     await waitForSafe(page, ".casinoicons");

//     // Open first casino table
//     console.log("➡ Opening first table...");
//     await page.click(".casinoicons:first-child a");

//     await waitForSafe(page, ".round-id", 20000);
//     console.log("✔ Casino table loaded.");
// }


// //------------------------------------------------------
// // RESTART BROWSER
// //------------------------------------------------------
// async function restartBrowser() {
//     console.log("♻ Restarting browser...");

//     try { await browser.close(); } catch {}

//     browser = await puppeteer.launch({
//         headless: "new",
//         // headless: false,
//         args: ["--no-sandbox", "--disable-setuid-sandbox"]
//     });

//     page = await browser.newPage();
//     await page.setViewport({ width: 1366, height: 900 });

//     await loginFlow();
// }


// //------------------------------------------------------
// // START SCRAPER
// //------------------------------------------------------
// async function startScraper() {
//     await restartBrowser();

//     // Restart Chrome every 30 minutes to avoid memory leaks
//     setInterval(() => {
//         restartBrowser();
//     }, 30 * 60 * 1000);

//     monitorLoop();
// }


// //------------------------------------------------------
// // MONITOR LOOP
// //------------------------------------------------------
// async function monitorLoop() {
//     console.log("▶ Monitoring round changes...");

//     while (true) {

//         // Check if chrome tab is alive
//         if (!(await pageIsAlive())) {
//             console.log("❌ Page crashed — restarting browser...");
//             await restartBrowser();
//             continue;
//         }

//         let rid = null;

//         try {
//             rid = await page.$eval(".round-id", el => el.textContent.trim());
//         } catch {
//             console.log("⚠ .round-id failed — refreshing...");
//             await restartBrowser();
//             continue;
//         }

//         if (rid && rid !== lastRoundId) {
//             lastRoundId = rid;

//             console.log("🔄 New Round:", rid);

//             fs.writeFileSync(
//                 STATE_FILE,
//                 JSON.stringify({ roundId: rid.replace("RID: ", "") }, null, 2)
//             );
//         }

//         await wait(3000);
//     }
// }



// async function monitorLoop() {
//     console.log("▶ Monitoring 20-20 & 1-Day Teen Patti...");

//     while (true) {

//         // Check if chrome tab is alive
//         if (!(await pageIsAlive())) {
//             console.log("❌ Page crashed — restarting browser...");
//             await restartBrowser();
//             continue;
//         }

//         // --------------------------------------------
//         // 20-20 Teenpatti (1st card)
//         // --------------------------------------------
//         await openTeenPattiTable(1);
//         let rid2020 = await waitForRoundId();

//         // if (rid2020 && rid2020 !== last2020) {
//         if (rid2020 && rid2020.trim() !== "RID:" && rid2020.length > 2 && rid2020 !== last2020) {
//             last2020 = rid2020;
//             console.log("🔵 20-20 New Round:", rid2020);

//               fs.writeFileSync(
//                 STATE_2020,
//                 JSON.stringify({ roundId: rid2020.replace("RID:", "") }, null, 2)
//             );
//         }

//         await wait(5000);

//         // --------------------------------------------
//         // 1-Day Teenpatti (4th card)
//         // --------------------------------------------
//         await openTeenPattiTable(4);
//         let rid1day = await waitForRoundId();

//         if (rid1day && rid1day.trim() !== "RID:" && rid1day.length > 2 && rid1day !== last1day) {
//             last1day = rid1day;
//             console.log("🟢 1-Day New Round:", rid1day);
//              fs.writeFileSync(
//                 STATE_1DAY,
//                 JSON.stringify({ roundId: rid1day.replace("RID:", "") }, null, 2)
//             );
//         }

//         await wait(5500);

//         // --------------------------------------------
//         // 20-20 Dragon Tiger (3th card)
//         // --------------------------------------------

//         await openTeenPattiTable(3);
//         let riddragon = await waitForRoundId();

//         if (riddragon && riddragon.trim() !== "RID:" && riddragon.length > 2 && riddragon !== lastriddragon) {
//             lastriddragon = riddragon;
//             console.log("🟢 20-20 dragon New Round:", riddragon);
//              fs.writeFileSync(
//                 STATE_DRAGON,
//                 JSON.stringify({ roundId: riddragon.replace("RID:", "") }, null, 2)
//             );
//         }

//         await wait(6000);


//          // --------------------------------------------
//         // 1Day Dragon Tiger (11th card)
//         // --------------------------------------------

//         await openTeenPattiTable(11);
//         let rid1dayDragon = await waitForRoundId();

//         if (rid1dayDragon && rid1dayDragon.trim() !== "RID:" && rid1dayDragon.length > 2 && rid1dayDragon !== lastrid1dayDragon) {
//             lastrid1dayDragon = rid1dayDragon;
//             console.log("🟢 1-Day dragon New Round:", rid1dayDragon);
//              fs.writeFileSync(
//                 STATE_1DAYDRAGON,
//                 JSON.stringify({ roundId: rid1dayDragon.replace("RID:", "") }, null, 2)
//             );
//         }

//         await wait(6500);
//     }
// }