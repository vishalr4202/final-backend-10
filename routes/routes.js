import express from 'express';
import { T10Login,T10AgentBalance } from '../controller/loginController.js';
import {T10Betlist} from '../controller/betlistController.js';
import { T10CricketBetlist } from '../controller/cricketController.js';
import { T10ClientLogin,T10ClientLogin2,T10ClientLogin3 } from '../controller/clientloginController.js';
import {placeOrder} from '../controller/orderController.js'
import { t10Balance,t10Balance2,t10Balance3 } from '../controller/balanceController.js';

 const router = express.Router();


router.get('/login', T10Login);
router.get('/userlogin', T10ClientLogin);
router.get('/userlogin2', T10ClientLogin2);
router.get('/userlogin3', T10ClientLogin3);
router.get('/betlist', T10Betlist);
router.get('/cricketbetlist',T10CricketBetlist)
router.get('/order',placeOrder)
router.get('/balance',t10Balance)
router.get('/balance2',t10Balance2)
router.get('/balance3',t10Balance3)
router.get('/agentBalance',T10AgentBalance)

export default router;