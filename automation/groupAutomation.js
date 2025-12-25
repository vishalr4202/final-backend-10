
//------------------------------------------------------
// REQUIRED MODULES
//------------------------------------------------------
import fs from "fs";
import puppeteer from "puppeteer";
let browser, page;

// Separate state files
const STATE_2020 = "./state_2020.json";
const STATE_1DAY = "./state_1day.json";
const STATE_DRAGON = "./state_dragon.json";
const STATE_1DAYDRAGON = './state_1daydragon.json';

let last2020 = null;
let last1day = null;
let lastriddragon = null;
let lastrid1dayDragon = null;


//------------------------------------------------------
// INIT STATE FILES
//------------------------------------------------------
if (!fs.existsSync(STATE_2020))
    fs.writeFileSync(STATE_2020, JSON.stringify({ roundId: null }, null, 2));

if (!fs.existsSync(STATE_1DAY))
    fs.writeFileSync(STATE_1DAY, JSON.stringify({ roundId: null }, null, 2));

if (!fs.existsSync(STATE_DRAGON))
    fs.writeFileSync(STATE_DRAGON, JSON.stringify({ roundId: null }, null, 2));

if (!fs.existsSync(STATE_1DAYDRAGON))
    fs.writeFileSync(STATE_1DAYDRAGON, JSON.stringify({ roundId: null }, null, 2));

const wait = ms => new Promise(res => setTimeout(res, ms));


//------------------------------------------------------
// SAFE SELECTOR
//------------------------------------------------------
async function waitForSafe(page, selector, timeout = 8000) {
    try {
        return await page.waitForSelector(selector, { timeout });
    } catch {
        return null;
    }
}


//------------------------------------------------------
// CHECK IF PAGE IS ALIVE
//------------------------------------------------------
async function pageIsAlive() {
    try {
        await page.title();
        return true;
    } catch {
        return false;
    }
}


//------------------------------------------------------
// LOGIN FLOW
//------------------------------------------------------
async function loginFlow() {
    console.log("➡ Opening login page...");

    await page.goto("https://t10exchange.com/login", {
        waitUntil: "networkidle2",
        timeout: 30000,
    });

    console.log("➡ Typing login...");
    await waitForSafe(page, "#userName");

    await page.type("#userName", "roney88");
    await page.type("#password", "abcd12345");
    await page.click(".loginBtn");

    await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 25000 })
        .catch(() => {});

    console.log("✔ Logged in successfully.");
}


//------------------------------------------------------
// OPEN TEEN PATTI TABLE (BY INDEX)
// index = 1 → 20-20 Teenpatti
// index = 4 → 1 Day Teenpatti
//------------------------------------------------------
async function openTeenPattiTable(index) {

    // Click HOME
    await page.evaluate(() => {
        const btn = [...document.querySelectorAll("a.navbar-item")]
            .find(a => a.innerText.trim() === "Home");
        if (btn) btn.click();
    });
    await wait(1200);

    // Click LIVE CASINO
    await page.evaluate(() => {
        const link = [...document.querySelectorAll("a.navbar-item")]
            .find(a => a.innerText.trim() === "Live Casino");
        if (link) link.click();
    });

    await waitForSafe(page, ".casinoicons");

    // Click table by index
    await page.evaluate((i) => {
        const cards = document.querySelectorAll(".casinoicons a");
        if (cards[i - 1]) cards[i - 1].click();
    }, index);

    await waitForSafe(page, ".round-id", 20000);
}


//------------------------------------------------------
// READ ROUND ID
//------------------------------------------------------
async function readRoundId() {
    try {
        return await page.$eval(".round-id", el =>
            el.textContent.trim().replace("RID: ", "")
        );
    } catch {
        return null;
    }
}

// async function waitForRoundId(timeout = 15000) {
//     const start = Date.now();

//     while (Date.now() - start < timeout) {
//         const rid = await readRoundId();
//         if (rid && rid.trim() !== "") return rid;
//         await wait(200); // retry every 200ms
//     }

//     return null; // timed out
// }


async function waitForRoundId(timeout = 20000) {
    const start = Date.now();

    while (Date.now() - start < timeout) {
        let rid = null;

        // if inside iframe
        const frame = page.frames().find(f => f.url().includes("teenpatti"));
        if (frame) {
            rid = await frame.$eval(".round-id", el => el.textContent.trim()).catch(() => null);
        } else {
            rid = await readRoundId();
        }

        if (rid && rid.trim() !== "" && rid.trim() !== "RID:") {
            return rid.replace(/^RID:\s*/, '').trim();
        }
        await wait(200); // retry every 200ms
    }

    return null;
}


let isRestarting = false;

//------------------------------------------------------
// RESTART BROWSER
//------------------------------------------------------
// async function restartBrowser() {
//     console.log("♻ Restarting browser...");

//     try { await browser.close(); } catch {}

//     browser = await puppeteer.launch({
//         // headless: "new",
//         headless: false,
//         args: ["--no-sandbox", "--disable-setuid-sandbox"]
//     });

//     page = await browser.newPage();
//     await page.setViewport({ width: 1366, height: 900 });

//     await loginFlow();
// }

async function restartBrowser() {
    isRestarting = true;  // signal monitorLoop to pause
    console.log("♻ Restarting browser...");

    try { await browser?.close(); } catch {}

    browser = await puppeteer.launch({
        headless: false,        // change to true if you want headless mode
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-background-timer-throttling",
            "--disable-renderer-backgrounding",
            "--disable-infobars",
            "--window-size=1366,900"
        ]
    });

    page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 900 });

    await loginFlow();

    isRestarting = false;  // done restarting
}



//------------------------------------------------------
// START SCRAPER
//------------------------------------------------------
export async function startScraper() {
    await restartBrowser();

    // Restart Chrome every 30 minutes
    setInterval(() => {
        restartBrowser();
    }, 30 * 60 * 1000);

    monitorLoop();
}


//------------------------------------------------------
// MONITOR BOTH TABLES
//------------------------------------------------------

async function monitorLoop() {
    console.log("▶ Monitoring 20-20 & 1-Day Teen Patti...");

    while (true) {

        if (isRestarting) {
            await wait(1000);  // wait until restart finishes
            continue;
        }

        if (!(await pageIsAlive())) {
            console.log("❌ Page crashed — restarting browser...");
            await restartBrowser();
            continue;
        }

        try {
            // -------------------------------
            // 20-20 Teenpatti (1st card)
            // -------------------------------
            await openTeenPattiTable(1);
            let rid2020 = await waitForRoundId();

            if (rid2020 && rid2020 !== last2020) {
                last2020 = rid2020;
                console.log("🔵 20-20 New Round:", rid2020);
                fs.writeFileSync(STATE_2020, JSON.stringify({ roundId: rid2020 }, null, 2));
            }

            await wait(5000);

            // -------------------------------
            // 1-Day Teenpatti (4th card)
            // -------------------------------
            await openTeenPattiTable(4);
            let rid1day = await waitForRoundId();

            if (rid1day && rid1day !== last1day) {
                last1day = rid1day;
                console.log("🔵 1-Day New Round:", rid1day);
                fs.writeFileSync(STATE_1DAY, JSON.stringify({ roundId: rid1day }, null, 2));
            }

            await wait(5500);

            // -------------------------------
            // 20-20 Dragon Tiger (3rd card)
            // -------------------------------
            await openTeenPattiTable(3);
            let riddragon = await waitForRoundId();

            if (riddragon && riddragon !== lastriddragon) {
                lastriddragon = riddragon;
                console.log("🟢 20-20 Dragon New Round:", riddragon);
                fs.writeFileSync(STATE_DRAGON, JSON.stringify({ roundId: riddragon }, null, 2));
            }

            await wait(6000);

            // -------------------------------
            // 1-Day Dragon Tiger (11th card)
            // -------------------------------
            await openTeenPattiTable(11);
            let rid1dayDragon = await waitForRoundId();

            if (rid1dayDragon && rid1dayDragon !== lastrid1dayDragon) {
                lastrid1dayDragon = rid1dayDragon;
                console.log("🟢 1-Day Dragon New Round:", rid1dayDragon);
                fs.writeFileSync(STATE_1DAYDRAGON, JSON.stringify({ roundId: rid1dayDragon }, null, 2));
            }

            await wait(6500);

        } catch (err) {
            console.log("⚠ Error in monitorLoop, restarting browser...", err.message);
            await restartBrowser();
        }
    }
}