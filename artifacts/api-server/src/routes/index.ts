import { Router, type IRouter } from "express";
import healthRouter from "./health";
import listsRouter from "./lists";
import categoriesRouter from "./categories";
import itemsRouter from "./items";
import statsRouter from "./stats";
import recipesRouter from "./recipes";

const router: IRouter = Router();

router.use(healthRouter);
router.use(listsRouter);
router.use(categoriesRouter);
router.use(itemsRouter);
router.use(statsRouter);
router.use(recipesRouter);

export default router;
