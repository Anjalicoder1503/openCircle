import express from "express";

import {
 getTopContributors
} from "../controllers/userController.js";


const router = express.Router();



router.get(
 "/top-contributors",
 getTopContributors
);



export default router;