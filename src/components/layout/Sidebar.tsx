import {Avatar, Button, Menu, type MenuProps} from "antd";
import React from "react";
import Sider from "antd/es/layout/Sider";
import {
    AppstoreOutlined, AuditOutlined,
    BankOutlined, CheckSquareOutlined, FileTextOutlined,
    HomeOutlined, SettingOutlined, ShopOutlined, UsergroupAddOutlined,
    UserOutlined
} from "@ant-design/icons";
import {useLocation, useNavigate} from "react-router";
import {pb} from "../../pocketbase/pocketbase.ts";
type MenuItem = Required<MenuProps>['items'][number];

function getItem(
    label: React.ReactNode,
    key: React.Key,
    icon?: React.ReactNode,
    children?: MenuItem[],
): MenuItem {
    return {
        key,
        icon,
        children,
        label,
    } as MenuItem;
}

const items: MenuItem[] = [
    getItem('Главная', 'dashboard', <HomeOutlined />),
    getItem('Сотрудники', 'employees', <UsergroupAddOutlined />),
    getItem('Архив сотрудников', 'employeesArchive', <AuditOutlined />),
    getItem('Справочник видов норм', 'norms_catalog', <CheckSquareOutlined />),
    getItem('Справочник норм СИЗ', 'ppeIssuanceStandards'),
    getItem('Справочник подразделений', 'divisions'),
    getItem('Настройки', 'settings', <SettingOutlined />),
    getItem('Склад', 'warehouse', <ShopOutlined />, [
        getItem(
            'Справочник номенклатуры',
            '/warehouse/nomenclature',
            <AppstoreOutlined />
        ),
        getItem(
            'Справочник контрагентов',
            '/warehouse/counterparties',
            <AppstoreOutlined />
        ),
        getItem(
            'Приходные накладные',
            '/warehouse/goodsReceiptNotes',
            <AppstoreOutlined />
        ),
    ]),
    getItem('Ведомость выдачи СИЗ', 'ppeIssuanceStatements', <FileTextOutlined />),

];

interface SidebarProps {
    onLogout?: () => void;
}

export const Sidebar = ({onLogout}: SidebarProps) => {

    const currentUser = pb.authStore.model;

    const userEmail = currentUser?.email ?? "Пользователь";
    const userName = currentUser?.name ?? currentUser?.username ?? "Пользователь";

    const navigate = useNavigate();
    const location = useLocation();

    const handleNavigation: MenuProps['onClick'] = (event) => {
        navigate(event.key);
    }

    return (
        <div className={'min-h-screen'}>
            <Sider
                width={280}
                className={'bg-gray-50 '}
                breakpoint="lg"
                collapsedWidth={0}
                style={{
                    position: 'fixed',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    height: '100vh',
                    overflowY: 'auto',
                    zIndex: 1000,
                }}
            >
                <div className={'flex flex-col min-h-screen'}>
                    <div className={"flex flex-col leading-tight overflow-hidden items-center"}>
                    <span className={'text-blue-500 text-base font-semibold tracking-wide whitespace-nowrap m-3'}>
                        <BankOutlined /> SIZ-YZUM
                    </span>
                    </div>
                    <div className={'flex-1'}>
                        <Menu
                            className={'bg-gray-50'}
                            selectedKeys={[location.pathname.replace('/', '')]}
                            mode="inline"
                            items={items}
                            onClick={handleNavigation}
                        />
                    </div>
                    <div className={'flex flex-row justify-center items-center'}>
                        <Avatar size="large" icon={<UserOutlined />} />
                        <div className={'flex flex-col m-3 justify-center items-center'}>
                            <div className={'flex gap-2'}>

                                <span>
                            {userEmail}
                        </span>
                            </div>
                            <span className={'text-black/40'}>
                             {userName}
                        </span>
                        </div>
                    </div>
                    <Button color={'magenta'} variant={'link'} onClick={onLogout}>Выйти из аккаунта</Button>
                </div>
            </Sider>
        </div>


    )
}