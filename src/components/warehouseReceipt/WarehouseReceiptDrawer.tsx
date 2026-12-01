import {Drawer} from "antd";

import type {WarehouseReceipt} from "../../types/WarehouseReceipt.ts";
import {WarehouseReceiptDetails} from "./ WarehouseReceiptDetails.tsx";
import type {WarehouseReceiptItem} from "../../types/WarehouseReceiptItem.ts";
import dayjs from "dayjs";
import Text from "antd/es/typography/Text";


interface WarehouseReceiptDrawerProps {
    receipt: WarehouseReceipt | null;
    onClose: () => void;
    open: boolean;
    items?: WarehouseReceiptItem[];
    loading: boolean;
}

export const WarehouseReceiptDrawer = ({receipt, onClose, open, items, loading}: WarehouseReceiptDrawerProps) => {

    return (
        <Drawer
            title={
            <div className={'flex flex-row justify-between items-center'}>
                <span className={'text-3xl'}>Приходная накладная</span>
                <Text type={'secondary'} className="text-lg">
                    Дата изменения: {receipt?.updated ? dayjs(receipt.updated).format('DD.MM.YY HH:mm:ss') : '-'}
                </Text>
            </div>}
            open={open}
            onClose={onClose}
            width="85%"
            placement="right"
            destroyOnHidden
            closable={false}
        >
            {receipt && (<WarehouseReceiptDetails
                receipt={receipt}
                items={items}
                loading={loading}
            />)}
        </Drawer>
    )
}