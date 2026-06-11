import { Router } from "express";

import { inventoryController } from "./inventory.controller";
import { requireAuth, requireRole } from "../../middleware/requireAuth";

export const inventoryRouter = Router();

const requireInventory = [requireAuth, requireRole("INVENTORY", "ADMIN")];

// Items
inventoryRouter.get("/items", ...requireInventory, (req, res, next) => {
  inventoryController.listItems(req, res).catch(next);
});
inventoryRouter.post("/items", ...requireInventory, (req, res, next) => {
  inventoryController.createItem(req, res).catch(next);
});
inventoryRouter.put("/items/:id", ...requireInventory, (req, res, next) => {
  inventoryController.updateItem(req, res).catch(next);
});
inventoryRouter.delete("/items/:id", ...requireInventory, (req, res, next) => {
  inventoryController.deleteItem(req, res).catch(next);
});

// Warehouses
inventoryRouter.get("/warehouses", ...requireInventory, (req, res, next) => {
  inventoryController.listWarehouses(req, res).catch(next);
});
inventoryRouter.post("/warehouses", ...requireInventory, (req, res, next) => {
  inventoryController.createWarehouse(req, res).catch(next);
});
inventoryRouter.put("/warehouses/:id", ...requireInventory, (req, res, next) => {
  inventoryController.updateWarehouse(req, res).catch(next);
});
inventoryRouter.delete("/warehouses/:id", ...requireInventory, (req, res, next) => {
  inventoryController.deleteWarehouse(req, res).catch(next);
});

// Stock
inventoryRouter.get("/stock", ...requireInventory, (req, res, next) => {
  inventoryController.stockOverview(req, res).catch(next);
});

// Inventory movements
inventoryRouter.get("/movements", ...requireInventory, (req, res, next) => {
  inventoryController.listMovements(req, res).catch(next);
});
inventoryRouter.post("/movements", ...requireInventory, (req, res, next) => {
  inventoryController.createMovement(req, res).catch(next);
});

