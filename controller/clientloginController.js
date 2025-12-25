
import { fetcher } from "../helper/fetcher.js"
import fs from 'fs/promises';


export const T10ClientLogin = async(req,res,next) => {
    const creds = {
    "password": "abcd12345",
    "userName": "pradeep213"
    // "password": "abcd12345",
    // "userName": "roney88"
    }
    try{
        const response = await fetcher('https://t10exchange.com/app/users/userLogin', 'POST', creds);
        console.log(response?.response?.data?.acessToken,"resp")
        await fs.writeFile("userAuth.json", JSON.stringify(response?.response?.data, null, 2));
        console.log("✅ t10 user auth saved");
        res.status(200).send({ message: response?.response?.data });
    }
    catch (err) {
    console.error("❌ T10 login error:", err);
    // res.status(500).send({ error: err.message });
    next(err)
  }
}

export const T10ClientLogin2 = async(req,res,next) => {
    const creds = {
    "password": "abcd1234",
    "userName": "rnv76"
    // "password": "abcd12345",
    // "userName": "roney88"
    }
    try{
        const response = await fetcher('https://t10exchange.com/app/users/userLogin', 'POST', creds);
        console.log(response?.response?.data?.acessToken,"resp")
        await fs.writeFile("userAuth2.json", JSON.stringify(response?.response?.data, null, 2));
        console.log("✅ t10 user auth 2 saved");
        res.status(200).send({ message: response?.response?.data });
    }
    catch (err) {
    console.error("❌ T10 login error 2:", err);
    // res.status(500).send({ error: err.message });
    next(err)
  }
}

export const T10ClientLogin3 = async(req,res,next) => {
    const creds = {
    "password": "abcd1234",
    "userName": "mi202"
    // "password": "abcd12345",
    // "userName": "roney88"
    }
    try{
        const response = await fetcher('https://t10exchange.com/app/users/userLogin', 'POST', creds);
        console.log(response?.response?.data?.acessToken,"resp")
        await fs.writeFile("userAuth3.json", JSON.stringify(response?.response?.data, null, 2));
        console.log("✅ t10 user auth 3 saved");
        res.status(200).send({ message: response?.response?.data });
    }
    catch (err) {
    console.error("❌ T10 login error 3:", err);
    // res.status(500).send({ error: err.message });
    next(err)
  }
}