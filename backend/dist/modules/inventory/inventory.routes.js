"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inventoryRouter = void 0;
const express_1 = require("express");
const inventory_controller_1 = require("./inventory.controller");
const requireAuth_1 = require("../../middleware/requireAuth");
exports.inventoryRouter = (0, express_1.Router)();
const requireInventory = [requireAuth_1.requireAuth, (0, requireAuth_1.requireRole)("INVENTORY", "ADMIN")];
// Items
exports.inventoryRouter.get("/items", ...requireInventory, (req, res, next) => {
    inventory_controller_1.inventoryController.listItems(req, res).catch(next);
});
exports.inventoryRouter.post("/items", ...requireInventory, (req, res, next) => {
    inventory_controller_1.inventoryController.createItem(req, res).catch(next);
});
exports.inventoryRouter.put("/items/:id", ...requireInventory, (req, res, next) => {
    inventory_controller_1.inventoryController.updateItem(req, res).catch(next);
});
exports.inventoryRouter.delete("/items/:id", ...requireInventory, (req, res, next) => {
    inventory_controller_1.inventoryController.deleteItem(req, res).catch(next);
});
// Warehouses
exports.inventoryRouter.get("/warehouses", ...requireInventory, (req, res, next) => {
    inventory_controller_1.inventoryController.listWarehouses(req, res).catch(next);
});
exports.inventoryRouter.post("/warehouses", ...requireInventory, (req, res, next) => {
    inventory_controller_1.inventoryController.createWarehouse(req, res).catch(next);
});
exports.inventoryRouter.put("/warehouses/:id", ...requireInventory, (req, res, next) => {
    inventory_controller_1.inventoryController.updateWarehouse(req, res).catch(next);
});
exports.inventoryRouter.delete("/warehouses/:id", ...requireInventory, (req, res, next) => {
    inventory_controller_1.inventoryController.deleteWarehouse(req, res).catch(next);
});
// Stock
exports.inventoryRouter.get("/stock", ...requireInventory, (req, res, next) => {
    inventory_controller_1.inventoryController.stockOverview(req, res).catch(next);
});
// Inventory movements
exports.inventoryRouter.get("/movements", ...requireInventory, (req, res, next) => {
    inventory_controller_1.inventoryController.listMovements(req, res).catch(next);
});
exports.inventoryRouter.post("/movements", ...requireInventory, (req, res, next) => {
    inventory_controller_1.inventoryController.createMovement(req, res).catch(next);
});
//# sourceMappingURL=inventory.routes.js.map