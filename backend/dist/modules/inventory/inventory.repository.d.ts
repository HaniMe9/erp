import type { ItemDto, InventoryMovementDto, WarehouseDto, StockRow, MovementType } from "./inventory.types";
export declare const inventoryRepository: {
    ensureUom(code: string, description?: string): Promise<number>;
    listItems(companyId: number): Promise<ItemDto[]>;
    createItem(input: {
        companyId: number;
        sku: string;
        name: string;
        category?: string | null;
        uomCode?: string;
        costMethod?: string;
    }): Promise<ItemDto>;
    getItem(companyId: number, id: number): Promise<ItemDto | null>;
    updateItem(input: {
        companyId: number;
        id: number;
        sku: string;
        name: string;
        category?: string | null;
        uomCode?: string;
        costMethod?: string;
    }): Promise<ItemDto>;
    deleteItem(companyId: number, id: number): Promise<void>;
    listWarehouses(companyId: number): Promise<WarehouseDto[]>;
    createWarehouse(input: {
        companyId: number;
        name: string;
        location?: string | null;
    }): Promise<WarehouseDto>;
    updateWarehouse(input: {
        companyId: number;
        id: number;
        name: string;
        location?: string | null;
    }): Promise<WarehouseDto>;
    deleteWarehouse(companyId: number, id: number): Promise<void>;
    getCurrentStock(companyId: number, itemId: number, warehouseId: number): Promise<number>;
    stockOverview(companyId: number, itemId: number): Promise<StockRow[]>;
    listMovements(companyId: number, input: {
        from?: string;
        to?: string;
        limit?: number;
        itemId?: number;
    }): Promise<InventoryMovementDto[]>;
    createMovements(input: {
        companyId: number;
        itemId: number;
        movementDate: string;
        movementType: MovementType;
        qty: number;
        warehouseId?: number;
        fromWarehouseId?: number;
        toWarehouseId?: number;
        referenceType?: string;
        referenceId?: number;
    }): Promise<InventoryMovementDto[]>;
};
//# sourceMappingURL=inventory.repository.d.ts.map