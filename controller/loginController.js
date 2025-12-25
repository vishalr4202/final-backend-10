
import { fetcher } from "../helper/fetcher.js"
import fs from 'fs/promises';


export const T10Login = async (req, res, next) => {
  const creds = {
    "password": "Rar1917",
    "userName": "t10rohney01"
  }
  try {
    const response = await fetcher('https://ag.t10exchange.com/ag/login/agentLogin', 'POST', creds);
    console.log(response?.response?.data?.acessToken, "resp")
    await fs.writeFile("auth.json", JSON.stringify(response?.response?.data, null, 2));
    console.log("✅ Lotus auth saved");
    res.status(200).send({ message: response?.response?.data });
  }
  catch (err) {
    console.error("❌ T10 login error:", err);
    // res.status(500).send({ error: err.message });
    next(err)
  }
}

export const T10AgentBalance = async (req, res, next) => {
  const eventId = "40020251129191327600"
  const body = {
    "eventId": eventId,
    "partnership": false
  }
  try {
    const authData = await fs.readFile("auth.json", "utf-8");
    const { accessToken, tokenType } = JSON.parse(authData);

    const response = await fetcher("https://ag.t10exchange.com/ag/exchange/marketanalysis/storeCBSPlMaster", 'POST', body, {
      Authorization: `${tokenType} ${accessToken}`,
    });
    if (response && response.response.meta.status_code == 200) {
      res.status(200).send({ message: Object.values(Object.values(response?.response?.pl)[0]) });
    }
    else {
      const error = new Error();
      error.statusCode = 500;
      error.message = "invalid event ID"
      throw error;
    }
  }
  catch (err) {
    console.error("❌ T10 login error:", err);
    // res.status(500).send({ error: err.message });
    next(err)
  }
}