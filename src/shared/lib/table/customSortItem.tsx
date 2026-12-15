import {CaretDownOutlined, CaretUpOutlined} from "@ant-design/icons";
import type {SortOrder} from "antd/lib/table/interface";

interface CustomSortIconProps {
    sortOrder?: SortOrder;
}


export const CustomSortIcon = ({ sortOrder }: CustomSortIconProps) => (
    <span
        style={{
            display: 'inline-flex',
            flexDirection: 'column',
            marginLeft: 8,
            lineHeight: '9px',
        }}
    >
    <CaretUpOutlined
        style={{
            fontSize: 11,
            color: sortOrder === 'ascend' ? '#FACC15' : '#FFFFFF80',
        }}
    />
    <CaretDownOutlined
        style={{
            fontSize: 11,
            color: sortOrder === 'descend' ? '#FACC15' : '#FFFFFF80',
        }}
    />
  </span>
);