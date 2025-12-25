import fs from "fs/promises";
import { fetcher } from "../helper/fetcher.js";


const BETLIST_URL = "https://www.t10exchange.com/app/exchange/users/userBalance";

export const t10Balance = async (req,res,next) => {
    try {
        const authData = await fs.readFile("userAuth.json", "utf-8");
        const { accessToken, tokenType } = JSON.parse(authData);

        const betDataReq = await fetcher(BETLIST_URL, "POST",{}, {
            Authorization: `${tokenType} ${accessToken}`,
        });
        
    if(betDataReq?.response?.status === 401){
      res.status(betDataReq?.response?.status).send({ message:betDataReq?.response?.statusText });
      return;
    }
        res.status(200).send({balance:betDataReq?.response?.data?.bankBalance})
    } catch (err) {
        console.error("❌ T10 login error:", err);
        // res.status(500).send({ error: err.message });
        next(err)
    }
}

export const t10Balance2 = async (req,res,next) => {
    try {
        const authData = await fs.readFile("userAuth2.json", "utf-8");
        const { accessToken, tokenType } = JSON.parse(authData);

        const betDataReq = await fetcher(BETLIST_URL, "POST",{}, {
            Authorization: `${tokenType} ${accessToken}`,
        });
        
    if(betDataReq?.response?.status === 401){
      res.status(betDataReq?.response?.status).send({ message:betDataReq?.response?.statusText });
      return;
    }
        res.status(200).send({balance:betDataReq?.response?.data?.bankBalance})
    } catch (err) {
        console.error("❌ T10 login error:", err);
        // res.status(500).send({ error: err.message });
        next(err)
    }
}

export const t10Balance3 = async (req,res,next) => {
    try {
        const authData = await fs.readFile("userAuth3.json", "utf-8");
        const { accessToken, tokenType } = JSON.parse(authData);

        const betDataReq = await fetcher(BETLIST_URL, "POST",{}, {
            Authorization: `${tokenType} ${accessToken}`,
        });
        
    if(betDataReq?.response?.status === 401){
      res.status(betDataReq?.response?.status).send({ message:betDataReq?.response?.statusText });
      return;
    }
        res.status(200).send({balance:betDataReq?.response?.data?.bankBalance})
    } catch (err) {
        console.error("❌ T10 login error:", err);
        // res.status(500).send({ error: err.message });
        next(err)
    }
}