// //------------------------------------------------------
// // REQUIRED MODULES
// //------------------------------------------------------
// import puppeteer from "puppeteer";
// import fs from "fs";

// let browser;
// let tabs = {
//     "2020": null,
//     "1DAY": null,
//     "DRAGON": null,
//     "1DAYDRAGON": null
// };

// const STATE_2020 = "./state_2020.json";
// const STATE_1DAY = "./state_1day.json";
// const STATE_DRAGON = "./state_dragon.json";
// const STATE_1DAYDRAGON = './state_1daydragon.json';

// let last = {
//     "2020": null,
//     "1DAY": null,
//     "DRAGON": null,
//     "1DAYDRAGON": null
// };

// const tableIndex = {
//     "2020": 1,
//     "1DAY": 4,
//     "DRAGON": 3,
//     "1DAYDRAGON": 11
// };

// const wait = ms => new Promise(res => setTimeout(res, ms));

// //------------------------------------------------------
// // INIT STATE FILES
// //------------------------------------------------------
// [STATE_2020, STATE_1DAY, STATE_DRAGON, STATE_1DAYDRAGON].forEach(path => {
//     if (!fs.existsSync(path)) fs.writeFileSync(path, JSON.stringify({ roundId: null }, null, 2));
// });

// //------------------------------------------------------
// // SAFE SELECTOR
// //------------------------------------------------------
// async function waitForSafe(page, selector, timeout = 8000) {
//     try { return await page.waitForSelector(selector, { timeout }); } 
//     catch { return null; }
// }

// //------------------------------------------------------
// // PAGE ALIVE CHECK
// //------------------------------------------------------
// async function pageIsAlive(page) {
//     try { await page.title(); return true; } 
//     catch { return false; }
// }

// //------------------------------------------------------
// // LOGIN FLOW (single tab)
// //------------------------------------------------------
// async function loginFlow(page) {
//     console.log("➡ Opening login page...");
//     await page.goto("https://t10exchange.com/login", { waitUntil: "networkidle2", timeout: 30000 });
    
//     console.log("➡ Typing login...");
//     await waitForSafe(page, "#userName");
//     await page.type("#userName", "roney88");
//     await page.type("#password", "abcd12345");
//     await page.click(".loginBtn");

//     await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 25000 }).catch(() => {});
//     console.log("✔ Logged in successfully.");
// }

// //------------------------------------------------------
// // OPEN TEEN PATTI TABLE
// //------------------------------------------------------
// async function openTeenPattiTable(page, index) {
//     // Click HOME
//     await page.evaluate(() => {
//         const btn = [...document.querySelectorAll("a.navbar-item")].find(a => a.innerText.trim() === "Home");
//         if (btn) btn.click();
//     });
//     await wait(1200);

//     // Click LIVE CASINO
//     await page.evaluate(() => {
//         const link = [...document.querySelectorAll("a.navbar-item")].find(a => a.innerText.trim() === "Live Casino");
//         if (link) link.click();
//     });
//     await waitForSafe(page, ".casinoicons");

//     // Click table by index
//     await page.evaluate(i => {
//         const cards = document.querySelectorAll(".casinoicons a");
//         if (cards[i - 1]) cards[i - 1].click();
//     }, index);

//     await waitForSafe(page, ".round-id", 20000);
// }

// //------------------------------------------------------
// // READ ROUND ID
// //------------------------------------------------------
// async function readRoundId(page) {
//     try {
//         return await page.$eval(".round-id", el => el.textContent.trim().replace("RID: ", ""));
//     } catch { return null; }
// }

// async function waitForRoundId(page, timeout = 20000) {
//     const start = Date.now();
//     while (Date.now() - start < timeout) {
//         let rid = null;
//         const frame = page.frames().find(f => f.url().includes("teenpatti"));
//         if (frame) rid = await frame.$eval(".round-id", el => el.textContent.trim()).catch(() => null);
//         else rid = await readRoundId(page);

//         if (rid && rid.trim() !== "" && rid.trim() !== "RID:") return rid.replace(/^RID:\s*/, '').trim();
//         await wait(200);
//     }
//     return null;
// }

// //------------------------------------------------------
// // RESTART BROWSER
// //------------------------------------------------------
// // let isRestarting = false;

// // async function restartBrowser() {
// //     isRestarting = true;
// //     console.log("♻ Restarting browser...");

// //     try { await browser?.close(); } catch {}

// //     browser = await puppeteer.launch({
// //         // headless: false,
// //         headless: false,
// //         args: [
// //             "--no-sandbox",
// //             "--disable-setuid-sandbox",
// //             "--disable-dev-shm-usage",
// //             "--disable-background-timer-throttling",
// //             "--disable-renderer-backgrounding",
// //             "--disable-infobars",
// //             "--window-size=1366,900"
// //         ]
// //     });

// //     // ------------------------------
// //     // 1. Open login tab and login
// //     // ------------------------------
// //     const loginTab = await browser.newPage();
// //     await loginTab.setViewport({ width: 1366, height: 900 });
// //     await loginFlow(loginTab);

// //     // Get cookies for other tabs
// //     const cookies = await loginTab.cookies();

// //     // ------------------------------
// //     // 2. Open other tabs (4 total)
// //     // ------------------------------
// //     for (let key of Object.keys(tabs)) {
// //         if (key === "2020") tabs[key] = loginTab; // reuse login tab for first table
// //         else {
// //             tabs[key] = await browser.newPage();
// //             await tabs[key].setViewport({ width: 1366, height: 900 });
// //             await tabs[key].goto("https://t10exchange.com/", { waitUntil: "networkidle2" });
// //             await tabs[key].setCookie(...cookies); // apply login session
// //         }
// //     }

// //     isRestarting = false;
// // }

// // RESTART BROWSER (fixed)
// async function restartBrowser() {
//     if (isRestarting) return; // prevent multiple restarts
//     isRestarting = true;

//     console.log("♻ Restarting browser...");
//     try { await browser?.close(); } catch {}

//     browser = await puppeteer.launch({ headless: false, args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--window-size=1366,900"] });

//     // 1. Login tab
//     const loginTab = await browser.newPage();
//     await loginTab.setViewport({ width: 1366, height: 900 });
//     await loginFlow(loginTab);
//     const cookies = await loginTab.cookies();

//     // 2. Open other tabs
//     for (let key of Object.keys(tabs)) {
//         if (key === "2020") tabs[key] = loginTab; // reuse login tab
//         else {
//             const newTab = await browser.newPage();
//             await newTab.setViewport({ width: 1366, height: 900 });
//             await newTab.goto("https://t10exchange.com/", { waitUntil: "networkidle2" });
//             await newTab.setCookie(...cookies);
//             tabs[key] = newTab;
//         }
//     }

//     isRestarting = false;
// }

// //------------------------------------------------------
// // POLL TABLE INDEPENDENTLY
// //------------------------------------------------------
// // async function pollTable(key, stateFile) {
// //     const page = tabs[key];
// //     const index = tableIndex[key];

// //     while (true) {
// //         if (isRestarting) { await wait(1000); continue; }
// //         if (!(await pageIsAlive(page))) { 
// //             console.log(`❌ ${key} tab crashed — restarting browser...`); 
// //             await restartBrowser(); 
// //             continue; 
// //         }

// //         try {
// //             await openTeenPattiTable(page, index);
// //             const rid = await waitForRoundId(page);
// //             if (rid && rid !== last[key]) {
// //                 last[key] = rid;
// //                 console.log(`🔹 ${key} New Round: ${rid}`);
// //                 fs.writeFileSync(stateFile, JSON.stringify({ roundId: rid }, null, 2));
// //             }
// //         } catch (err) {
// //             console.log(`⚠ Error in ${key} polling, restarting browser...`, err.message);
// //             await restartBrowser();
// //         }

// //         await wait(5000 + Math.floor(Math.random() * 1000));
// //     }
// // }

// let pollingLoops = {};
// let isRestarting = false;

// async function pollTable(key, stateFile) {
//     while (true) {
//         if (isRestarting) { await wait(1000); continue; }

//         const page = tabs[key]; // always get the current tab
//         if (!page) { await wait(1000); continue; }

//         try {
//             if (!(await pageIsAlive(page))) throw new Error("Tab crashed");

//             await openTeenPattiTable(page, tableIndex[key]);
//             const rid = await waitForRoundId(page);

//             if (rid && rid !== last[key]) {
//                 last[key] = rid;
//                 console.log(`🔹 ${key} New Round: ${rid}`);
//                 fs.writeFileSync(stateFile, JSON.stringify({ roundId: rid }, null, 2));
//             }

//             await wait(5000 + Math.floor(Math.random() * 1000));
//         } catch (err) {
//             console.log(`❌ ${key} tab crashed — restarting browser...`);
//             await restartBrowser();
//         }
//     }
// }


// //------------------------------------------------------
// // START SCRAPER
// //------------------------------------------------------
// export async function startTabScraper() {
//     await restartBrowser();

//     // Restart browser every 30 minutes
//     setInterval(() => restartBrowser(), 10 * 60 * 1000);

//     // Start independent polling loops
//     pollTable("2020", STATE_2020);
//     pollTable("1DAY", STATE_1DAY);
//     pollTable("DRAGON", STATE_DRAGON);
//     pollTable("1DAYDRAGON", STATE_1DAYDRAGON);
// }






// working perfectly for 4tabs with refresh
//------------------------------------------------------
// REQUIRED MODULES
//------------------------------------------------------
// import puppeteer from "puppeteer";
// import fs from "fs";

// let browser;
// let tabs = {
//     "2020": null,
//     // "1DAY": null,
//     "DRAGON": null,
//     // "1DAYDRAGON": null
// };

// const STATE_2020 = "./state_2020.json";
// const STATE_1DAY = "./state_1day.json";
// const STATE_DRAGON = "./state_dragon.json";
// const STATE_1DAYDRAGON = "./state_1daydragon.json";

// let last = {
//     "2020": null,
//     "1DAY": null,
//     "DRAGON": null,
//     "1DAYDRAGON": null
// };

// const tableIndex = {
//     "2020": 1,
//     // "1DAY": 4,
//     "DRAGON": 3,
//     // "1DAYDRAGON": 11
// };

// const wait = ms => new Promise(res => setTimeout(res, ms));

// //------------------------------------------------------
// // INIT STATE FILES
// //------------------------------------------------------
// [STATE_2020, STATE_1DAY, STATE_DRAGON, STATE_1DAYDRAGON].forEach(path => {
//     if (!fs.existsSync(path)) fs.writeFileSync(path, JSON.stringify({ roundId: null }, null, 2));
// });

// //------------------------------------------------------
// // SAFE SELECTOR
// //------------------------------------------------------
// async function waitForSafe(page, selector, timeout = 8000) {
//     try { return await page.waitForSelector(selector, { timeout }); }
//     catch { return null; }
// }

// //------------------------------------------------------
// // PAGE ALIVE CHECK
// //------------------------------------------------------
// async function pageIsAlive(page) {
//     try { await page.title(); return true; }
//     catch { return false; }
// }

// //------------------------------------------------------
// // LOGIN FLOW
// //------------------------------------------------------
// async function loginFlow(page) {
//     console.log("➡ Opening login page...");
//     await page.goto("https://t10exchange.com/login", { waitUntil: "networkidle2", timeout: 30000 });

//     console.log("➡ Typing login...");
//     await waitForSafe(page, "#userName");
//     await page.type("#userName", "roney88");
//     await page.type("#password", "abcd12345");
//     await page.click(".loginBtn");

//     await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 25000 }).catch(() => {});
//     console.log("✔ Logged in successfully.");
// }

// //------------------------------------------------------
// // OPEN TEEN PATTI TABLE
// //------------------------------------------------------
// async function openTeenPattiTable(page, index) {
//     // Home
//     await page.evaluate(() => {
//         const btn = [...document.querySelectorAll("a.navbar-item")]
//             .find(a => a.innerText.trim() === "Home");
//         if (btn) btn.click();
//     });
//     await wait(1200);

//     // Live Casino
//     await page.evaluate(() => {
//         const link = [...document.querySelectorAll("a.navbar-item")]
//             .find(a => a.innerText.trim() === "Live Casino");
//         if (link) link.click();
//     });

//     await waitForSafe(page, ".casinoicons");

//     // Select table
//     await page.evaluate(i => {
//         const cards = document.querySelectorAll(".casinoicons a");
//         if (cards[i - 1]) cards[i - 1].click();
//     }, index);

//     await waitForSafe(page, ".round-id", 20000);
//     console.log("✔ Table loaded:", index);
// }

// //------------------------------------------------------
// // READ ROUND ID
// //------------------------------------------------------
// async function readRoundId(page) {
//     try { return await page.$eval(".round-id", el => el.textContent.trim().replace("RID: ", "")); }
//     catch { return null; }
// }

// async function waitForRoundId(page, timeout = 20000) {
//     const start = Date.now();
//     while (Date.now() - start < timeout) {
//         let rid = null;
//         const frame = page.frames().find(f => f.url().includes("teenpatti"));

//         if (frame) {
//             rid = await frame.$eval(".round-id", el => el.textContent.trim()).catch(() => null);
//         } else {
//             rid = await readRoundId(page);
//         }

//         if (rid && rid.trim() !== "" && rid !== "RID:") {
//             return rid.replace(/^RID:\s*/, "");
//         }

//         await wait(200);
//     }
//     return null;
// }

// //------------------------------------------------------
// // HARD ANTI-IDLE — REAL CLICK
// //------------------------------------------------------
// async function keepAlive(page) {
//     try {
//         const frame = page.frames().find(f => f.url().includes("teenpatti"));
//         if (frame) {
//             await frame.evaluate(() => {
//                 const el = document.querySelector(".round-id");
//                 if (el) {
//                     el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
//                 }
//             });
//         } else {
//             await page.evaluate(() =>
//                 document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }))
//             );
//         }
//     } catch (err) {
//         console.log("⚠ keepAlive error:", err.message);
//     }
// }

// //------------------------------------------------------
// // HOME DETECTION (iframe crash, idle logout, redirect)
// //------------------------------------------------------
// async function detectHome(page) {
//     try {
//         const round = await page.$(".round-id");
//         if (round) return false; // OK

//         const frame = page.frames().find(f => f.url().includes("teenpatti"));
//         if (frame) {
//             const rid = await frame.$(".round-id");
//             if (rid) return false;
//         }

//         // If we reached here, page is NOT in game
//         return true;
//     } catch {
//         return true;
//     }
// }

// //------------------------------------------------------
// // RESTART BROWSER
// //------------------------------------------------------
// let isRestarting = false;

// async function restartBrowser() {
//     if (isRestarting) return;
//     isRestarting = true;

//     console.log("♻ Restarting browser...");
//     try { await browser?.close(); } catch {}

//     browser = await puppeteer.launch({
//         headless: false,
//         args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--window-size=1366,900"]
//     });

//     // Login
//     const loginTab = await browser.newPage();
//     await loginTab.setViewport({ width: 1366, height: 900 });
//     await loginFlow(loginTab);
//     const cookies = await loginTab.cookies();

//     // Create remaining tabs
//     for (let key of Object.keys(tabs)) {
//         let page;

//         if (key === "2020") {
//             page = loginTab;
//         } else {
//             page = await browser.newPage();
//             await page.setViewport({ width: 1366, height: 900 });
//             await page.setCookie(...cookies);

//             // IMPORTANT: load the homepage first
//             await page.goto("https://t10exchange.com/", { waitUntil: "networkidle2" });
//         }

//         tabs[key] = page;

//         // Load Teen Patti table once
//         await openTeenPattiTable(page, tableIndex[key]);
//         console.log(`✔ ${key} ready`);
//     }

//     isRestarting = false;
// }

// //------------------------------------------------------
// // POLL TABLE
// //------------------------------------------------------
// async function pollTable(key, stateFile) {
//     let lastKeepAlive = Date.now();

//     while (true) {
//         if (isRestarting) { await wait(1000); continue; }

//         const page = tabs[key];
//         if (!page) { await wait(500); continue; }

//         try {
//             if (!(await pageIsAlive(page))) throw new Error("Tab crashed");

//             // Detect if returned to Home
//             if (await detectHome(page)) {
//                 console.log(`🏠 ${key} returned Home — reloading table`);
//                 await openTeenPattiTable(page, tableIndex[key]);
//                 continue;
//             }

//             // Read round id
//             const rid = await waitForRoundId(page);

//             if (rid && rid !== last[key]) {
//                 last[key] = rid;
//                 console.log(`🔹 ${key} New Round: ${rid}`);
//                 fs.writeFileSync(stateFile, JSON.stringify({ roundId: rid }, null, 2));
//             }

//             // Anti-idle click every 60 seconds
//             if (Date.now() - lastKeepAlive > 60 * 1000) {
//                 lastKeepAlive = Date.now();
//                 await keepAlive(page);
//             }

//             await wait(1500);
//         } catch (err) {
//             console.log(`❌ ${key} error:`, err.message);
//             await restartBrowser();
//         }
//     }
// }

// //------------------------------------------------------
// // START SCRAPER
// //------------------------------------------------------
// export async function startTabScraper() {
//     await restartBrowser();

//     // Browser refresh safety every 30 mins
//     setInterval(() => restartBrowser(), 30 * 60 * 1000);

//     pollTable("2020", STATE_2020);
//     pollTable("1DAY", STATE_1DAY);
//     pollTable("DRAGON", STATE_DRAGON);
//     pollTable("1DAYDRAGON", STATE_1DAYDRAGON);
// }







// perfect working for 4 tabs + lay enabled on 1day teenpatti

//------------------------------------------------------
// REQUIRED MODULES
//------------------------------------------------------
import puppeteer from "puppeteer";
import fs from "fs";

let browser;
let tabs = {
    "2020": null,
    "1DAY": null,
    "DRAGON": null,
    // "1DAYDRAGON": null
};

const STATE_2020 = "./state_2020.json";
const STATE_1DAY = "./state_1day.json";
const STATE_DRAGON = "./state_dragon.json";
const STATE_1DAYDRAGON = "./state_1daydragon.json";

let last = {
    "2020": null,
    "1DAY": null,
    "DRAGON": null,
    // "1DAYDRAGON": null
};

const tableIndex = {
    "2020": 1,
    "1DAY": 4,
    "DRAGON": 3,
    // "1DAYDRAGON": 11
};

const wait = ms => new Promise(res => setTimeout(res, ms));

//------------------------------------------------------
// INIT STATE FILES
//------------------------------------------------------
[STATE_2020, STATE_1DAY, STATE_DRAGON, STATE_1DAYDRAGON].forEach(path => {
    if (!fs.existsSync(path)) fs.writeFileSync(path, JSON.stringify({ roundId: null }, null, 2));
});

//------------------------------------------------------
// SAFE SELECTOR
//------------------------------------------------------
async function waitForSafe(page, selector, timeout = 8000) {
    try { return await page.waitForSelector(selector, { timeout }); }
    catch { return null; }
}

//------------------------------------------------------
// PAGE ALIVE CHECK
//------------------------------------------------------
async function pageIsAlive(page) {
    try { await page.title(); return true; }
    catch { return false; }
}

//------------------------------------------------------
// LOGIN FLOW
//------------------------------------------------------
async function loginFlow(page) {
    console.log("➡ Opening login page...");
    await page.goto("https://t10exchange.com/login", { waitUntil: "networkidle2", timeout: 30000 });

    console.log("➡ Typing login...");
    await waitForSafe(page, "#userName");
    await page.type("#userName","roney88");
    await page.type("#password", "abcd12345");
    await page.click(".loginBtn");

    await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 25000 }).catch(() => {});
    console.log("✔ Logged in successfully.");
}

//------------------------------------------------------
// OPEN TEEN PATTI TABLE
//------------------------------------------------------
async function openTeenPattiTable(page, index) {
    await page.evaluate(() => {
        const btn = [...document.querySelectorAll("a.navbar-item")].find(a => a.innerText.trim() === "Home");
        if (btn) btn.click();
    });
    await wait(1200);

    await page.evaluate(() => {
        const link = [...document.querySelectorAll("a.navbar-item")].find(a => a.innerText.trim() === "Live Casino");
        if (link) link.click();
    });

    await waitForSafe(page, ".casinoicons");

    await page.evaluate(i => {
        const cards = document.querySelectorAll(".casinoicons a");
        if (cards[i - 1]) cards[i - 1].click();
    }, index);

    await waitForSafe(page, ".round-id", 20000);
    console.log("✔ Table loaded:", index);
}

//------------------------------------------------------
// READ ROUND ID
//------------------------------------------------------
async function readRoundId(page) {
    try { return await page.$eval(".round-id", el => el.textContent.trim().replace("RID: ", "")); }
    catch { return null; }
}

async function waitForRoundId(page, timeout = 20000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        let rid = null;
        const frame = page.frames().find(f => f.url().includes("teenpatti"));

        if (frame) {
            rid = await frame.$eval(".round-id", el => el.textContent.trim()).catch(() => null);
        } else {
            rid = await readRoundId(page);
        }

        if (rid && rid.trim() !== "" && rid !== "RID:") {
            return rid.replace(/^RID:\s*/, "");
        }

        await wait(200);
    }
    return null;
}

//------------------------------------------------------
// LAY CHECK — ONLY FOR 1DAY
//------------------------------------------------------
async function layExists(page) {
    const frame = page.frames().find(f => f.url().includes("teenpatti"));
    const ctx = frame || page;

    return await ctx.evaluate(() => {
        const cells = [...document.querySelectorAll("td.lay a")];
        return cells.some(a => {
            const n = parseFloat((a.childNodes[0]?.textContent || "").trim() || "0");
            return n > 0;
        });
    });
}

//------------------------------------------------------
// HARD ANTI-IDLE
//------------------------------------------------------
async function keepAlive(page) {
    try {
        const frame = page.frames().find(f => f.url().includes("teenpatti"));
        if (frame) {
            await frame.evaluate(() => {
                const el = document.querySelector(".round-id");
                if (el) el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
            });
        } else {
            await page.evaluate(() =>
                document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }))
            );
        }
    } catch {}
}

//------------------------------------------------------
// HOME DETECTION
//------------------------------------------------------
async function detectHome(page) {
    try {
        const round = await page.$(".round-id");
        if (round) return false;

        const frame = page.frames().find(f => f.url().includes("teenpatti"));
        if (frame) {
            const rid = await frame.$(".round-id");
            if (rid) return false;
        }
        return true;
    } catch {
        return true;
    }
}

//------------------------------------------------------
// RESTART BROWSER
//------------------------------------------------------
let isRestarting = false;

async function restartBrowser() {
    if (isRestarting) return;
    isRestarting = true;

    console.log("♻ Restarting browser...");
    try { await browser?.close(); } catch {}

    browser = await puppeteer.launch({
        headless: "new",
        args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--window-size=1366,900"]
    });

    const loginTab = await browser.newPage();
    await loginTab.setViewport({ width: 1366, height: 900 });
    await loginFlow(loginTab);
    const cookies = await loginTab.cookies();

    for (let key of Object.keys(tabs)) {
        let page;

        if (key === "2020") {
            page = loginTab;
        } else {
            page = await browser.newPage();
            await page.setViewport({ width: 1366, height: 900 });
            await page.setCookie(...cookies);
            await page.goto("https://t10exchange.com/", { waitUntil: "networkidle2" });
        }

        tabs[key] = page;
        await openTeenPattiTable(page, tableIndex[key]);
        console.log(`✔ ${key} ready`);
    }

    isRestarting = false;
}

//------------------------------------------------------
// POLL TABLE
//------------------------------------------------------
async function pollTable(key, stateFile) {
    let lastKeepAlive = Date.now();

    while (true) {
        if (isRestarting) { await wait(1000); continue; }

        const page = tabs[key];
        if (!page) { await wait(500); continue; }

        try {
            if (!(await pageIsAlive(page))) throw new Error("Tab crashed");

            if (await detectHome(page)) {
                console.log(`🏠 ${key} returned Home — reloading table`);
                await openTeenPattiTable(page, tableIndex[key]);
                continue;
            }

            const rid = await waitForRoundId(page);

            if (rid && rid !== last[key]) {
                last[key] = rid;
                console.log(`🔹 ${key} New Round: ${rid}`);
                fs.writeFileSync(stateFile, JSON.stringify({ roundId: rid }, null, 2));
            }

            // ✅ LAY CHECK ONLY FOR 1DAY
            if (key === "1DAY") {
                const layActive = await layExists(page);
                fs.writeFileSync("lay_status_1DAY.json", JSON.stringify({ lay: layActive }, null, 2));
                // console.log(`LAY > 0 on 1DAY?`, layActive);
            }

            // Anti-idle click
            if (Date.now() - lastKeepAlive > 60000) {
                lastKeepAlive = Date.now();
                await keepAlive(page);
            }

            await wait(1500);
        } catch (err) {
            console.log(`❌ ${key} error:`, err.message);
            await restartBrowser();
        }
    }
}

//------------------------------------------------------
// START SCRAPER
//------------------------------------------------------
export async function startTabScraper() {
    await restartBrowser();

    setInterval(() => restartBrowser(), 30 * 60 * 1000);

    pollTable("2020", STATE_2020);
    pollTable("1DAY", STATE_1DAY);
    pollTable("DRAGON", STATE_DRAGON);
    pollTable("1DAYDRAGON", STATE_1DAYDRAGON);
}
