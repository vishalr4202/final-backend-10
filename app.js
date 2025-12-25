//------------------------------------------------------
// IMPORTS
//------------------------------------------------------
import express from "express";
import cors from "cors";
import { startTabScraper } from "./automation/tabsAutomation.js";
import { MongoConnect } from "./db/mongo.js";
import loginRouter from "./routes/routes.js";
import { startt10Stream } from "./worker/workert10.js";


//------------------------------------------------------
// APP SETUP
//------------------------------------------------------
const app = express();
const PORT = 5001;



//------------------------------------------------------
// EXPRESS MIDDLEWARE + ROUTES
//------------------------------------------------------
app.use(express.json());

app.use(cors({
    origin: ["http://localhost:5173", "*"],
    optionsSuccessStatus: 200
}));

app.use(loginRouter);


//------------------------------------------------------
// START SERVER + MONGO + SCRAPER
//------------------------------------------------------
MongoConnect(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
        startTabScraper();
        startt10Stream();
    });
});
