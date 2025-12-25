import fs from "fs/promises"
import path from "path";

async function get2020PattiRoundIdFromFile() {
    const filePath = path.join(process.cwd(), "state_2020.json");
    const fileContents = await fs.readFile(filePath, "utf-8");
    const { roundId } = JSON.parse(fileContents);
    if (!roundId) throw new Error("No roundId in state_2020.json");
    return roundId;
}

async function get2020DragonRoundIdFromFile() {
    const filePath = path.join(process.cwd(), "state_dragon.json");
    const fileContents = await fs.readFile(filePath, "utf-8");
    const { roundId } = JSON.parse(fileContents);
    if (!roundId) throw new Error("no round id in state_dragon.json");
    return roundId;
}

async function getSessionTokenFromFile() {
    const filePath = path.join(process.cwd(), "userAuth.json");
    const fileContents = await fs.readFile(filePath, "utf-8");
    const { tokenType, accessToken } = JSON.parse(fileContents);
    if (!accessToken) throw new Error("No session token found in userAuth.json");
    return accessToken;
}

async function getSessionTokenFromFile2() {
    const filePath = path.join(process.cwd(), "userAuth2.json");
    const fileContents = await fs.readFile(filePath, "utf-8");
    const { tokenType, accessToken } = JSON.parse(fileContents);
    if (!accessToken) throw new Error("No session token found in userAuth2.json");
    return accessToken;
}

async function getSessionTokenFromFile3() {
    const filePath = path.join(process.cwd(), "userAuth3.json");
    const fileContents = await fs.readFile(filePath, "utf-8");
    const { tokenType, accessToken } = JSON.parse(fileContents);
    if (!accessToken) throw new Error("No session token found in userAuth3.json");
    return accessToken;
}

async function get1DayRoundIdFromFile() {
    const filePath = path.join(process.cwd(), "state_1day.json");
    const fileContents = await fs.readFile(filePath, "utf-8");
    const { roundId } = JSON.parse(fileContents);
    if (!roundId) throw new Error("no round id in state_dragon.json");
    return roundId;
}

async function isLayTrue() {
    const filePath = path.join(process.cwd(), "lay_status_1DAY.json");
    const fileContents = await fs.readFile(filePath, "utf-8");
    const { lay } = JSON.parse(fileContents);
    if (!lay) throw new Error("No roundId in state_2020.json");
    return lay;
}

const players = {
    "PLAYER B": "30820190609",
    "PLAYER A": "30820190610"
}

const DT = {
    "TIGER": '38372466',
    "DRAGON": '3884437',
    "TIE": '3954374'
}


const placeOrderUrl = "https://casino.t10exchange.com/casinoapp/exchange/users/casino/placebet";
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const incrementodds = 1.5;
const place2020TeenPatti = async (selectionName, stake, token) => {
    const roundId = await get2020PattiRoundIdFromFile();
    console.log(parseInt(roundId, 10) + 1)
    const finalRoundId = (parseInt(roundId, 10) + 1).toString();
    const selectionId = players[selectionName]
    console.log(players["PLAYER A"])
    const body = {
        "marketId": finalRoundId,
        "selectionId": selectionId,
        "stake": parseInt((stake * incrementodds), 10),
        // "stake": Math.ceil(stake*0.9).toString(),
        // "stake":'200',
        "eventId": "99.0010",
        "flag": "back"
    }
    // console.log(parseInt((stake * 1), 10), "stake")
    // for (let i = 0; i < 100000000; i++) { }
    try {
        await sleep(550);
        const orderResponse = await fetch(placeOrderUrl, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify(body),
        });

        const orderText = await orderResponse.text();
        if (!orderResponse.ok) throw new Error(orderText);
        console.log(JSON.parse(orderText));
        return JSON.parse(orderText);
    } catch (error) {
        console.error("Error with order placement:", error);
        return null;
    }
}


const place2020DragonTiger = async (selectionName, stake, token) => {
    const roundId = await get2020DragonRoundIdFromFile()
    const selectedId = DT[selectionName];
    const tieId = DT["TIE"];
    const finalRoundId = (parseInt(roundId, 10) + 1).toString();
    // 90% stake to selected outcome
    const selectedBody = {
        marketId: finalRoundId,
        selectionId: selectedId,
        stake: parseInt(stake * 0.9, 10) * incrementodds,
        eventId: "99.0019",
        flag: "back"
    };

    // 10% stake to tie
    const tieBody = {
        marketId: finalRoundId,
        selectionId: tieId,
        stake: parseInt(stake * 0.1, 10) * incrementodds,
        eventId: "99.0019",
        flag: "back"
    };

    try {
        await sleep(500)
        // Place bet on selected outcome
        const selectedResponse = await fetch(placeOrderUrl, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify(selectedBody),
        });
        const selectedResult = await selectedResponse.json();
        if (!selectedResponse.ok) throw new Error(JSON.stringify(selectedResult));

        await sleep(2000);

        // Place bet on tie
        const tieResponse = await fetch(placeOrderUrl, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify(tieBody),
        });
        const tieResult = await tieResponse.json();
        if (!tieResponse.ok) throw new Error(JSON.stringify(tieResult));

        console.log("Dragon Tiger bets placed:", { selectedResult, tieResult });
        return { selectedResult, tieResult };

    } catch (error) {
        console.error("Error placing Dragon Tiger bets:", error);
        return null;
    }
};


const place1DayTeenPatti = async (selectionName, stake, token, type) => {
    const roundId = await get1DayRoundIdFromFile();
    const lay = await isLayTrue();
    const finalRoundId = (parseInt(roundId, 10) + 1).toString();
    const selections = {
        "PLAYER A": "30820190609",
        "PLAYER B": "30820190610"
    }
    let body
    if (lay) {
        body = {
            "marketId": finalRoundId,
            "selectionId": selections[selectionName],
            "stake": stake * incrementodds,
            "eventId": "99.0013",
            "flag": type == 'B' ? 'lay' : 'back'
        }
    }
    else {
        body = {
            "marketId": finalRoundId,
            "selectionId": selectionName == "PLAYER A" ? selections["PLAYER B"] : selections["PLAYER A"],
            "stake": stake * incrementodds,
            "eventId": "99.0013",
            "flag": 'back'
        }
    }
    console.log("1day body",body)
    try {
        await sleep(550);
        const orderResponse = await fetch(placeOrderUrl, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify(body),
        });

        const orderText = await orderResponse.text();
        if (!orderResponse.ok) throw new Error(orderText);
        console.log(JSON.parse(orderText));
        return JSON.parse(orderText);
    } catch (error) {
        console.error("Error with order placement:", error);
        return null;
    }
}


export const placeOrder = async ({ selectionName, stake, eventName, type }) => {
    const token = await getSessionTokenFromFile();
    const token2 = await getSessionTokenFromFile2();
    const token3 = await getSessionTokenFromFile3();

    if (eventName == "20-20 TEEN PATTI") {
        return await place2020TeenPatti(selectionName, stake, token)
    }
    if (eventName == "20-20 DRAGON TIGER" && selectionName != "TIE") {
        return await place2020DragonTiger(selectionName, stake, token2);
    }
    if (eventName == "1DAY TEEN PATTI") {
        return await place1DayTeenPatti(selectionName, stake, token3, type)
    }

}