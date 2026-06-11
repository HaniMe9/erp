export type MovementType = "RECEIPT" | "ISSUE" | "TRANSFER_OUT" | "TRANSFER_IN" | "TRANSFER";
export type UomDto = {
    id: number;
    code: string;
    description: string;
};
export type ItemDto = {
    id: number;
    companyId: number;
    sku: string;
    name: string;
    category: string | null;
    uomId: number;
    uomCode?: string;
    costMethod: string;
};
export type WarehouseDto = {
    id: number;
    companyId: number;
    name: string;
    location: string | null;
};
export type InventoryMovementDto = {
    id: number;
    companyId: number;
    itemId: number;
    itemSku: string;
    warehouseId: number;
    warehouseName: string;
    movementType: string;
    qty: number;
    referenceType: string | null;
    referenceId: number | null;
    movementDate: string;
};
export type StockRow = {
    itemId: number;
    sku: string;
    itemName: string;
    warehouseId: number;
    warehouseName: string;
    qty: number;
};
//# sourceMappingURL=inventory.types.d.ts.map