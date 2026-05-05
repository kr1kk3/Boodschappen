import { Router, type IRouter } from "express";
import healthRouter from "./health";
import listsRouter from "./lists";
import categoriesRouter from "./categories";
import itemsRouter from "./items";

const router: IRouter = Router();

router.use(healthRouter);
router.use(listsRouter);
router.use(categoriesRouter);
router.use(itemsRouter);

export default router;
