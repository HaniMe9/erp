import type { InventoryMovementDto, ItemDto, WarehouseDto, StockRow } from "./inventory.types";
export declare const inventoryService: {
    listItems(companyId: number): Promise<ItemDto[]>;
    createItem(companyId: number, input: unknown): Promise<ItemDto>;
    updateItem(companyId: number, id: number, input: unknown): Promise<ItemDto>;
    deleteItem(companyId: number, id: number): Promise<void>;
    listWarehouses(companyId: number): Promise<WarehouseDto[]>;
    createWarehouse(companyId: number, input: unknown): Promise<WarehouseDto>;
    updateWarehouse(companyId: number, id: number, input: unknown): Promise<WarehouseDto>;
    deleteWarehouse(companyId: number, id: number): Promise<void>;
    stockOverview(companyId: number, itemId: number): Promise<StockRow[]>;
    listMovements(companyId: number, input: {
        from?: string;
        to?: string;
        limit?: number;
    }): Promise<InventoryMovementDto[]>;
    createMovement(companyId: number, input: unknown): Promise<InventoryMovementDto[]>;
};
//# sourceMappingURL=inventory.service.d.ts.map