import { ConfigProvider, theme } from 'antd';

interface AppProviderProps {
    children: React.ReactNode;
}

export const AppProvider = ({ children }: AppProviderProps) => {
    return (
        <ConfigProvider
            theme={{
                algorithm: theme.defaultAlgorithm,

                token: {
                    colorPrimary: '#2563EB',
                    colorText: '#1F2937',
                    colorTextSecondary: '#64748B',
                    colorBorder: '#DCE3ED',
                    colorBgContainer: '#FFFFFF',
                    borderRadius: 8,
                },

                components: {
                    Table: {
                        // Заголовок
                        headerBg: '#1E40AF',
                        headerColor: '#FFFFFF',
                        headerSplitColor: '#5475C5',

                        // Сортировка — фон при наведении и активации
                        headerSortActiveBg: '#1D3A91',
                        headerSortHoverBg: '#3159B7',
                        fixedHeaderSortActiveBg: '#1D3A91',

                        // Фильтры в заголовке
                        headerFilterHoverBg: '#3159B7',

                        // Столбец с активной сортировкой
                        bodySortBg: '#F8FAFF',

                        // Строки
                        rowHoverBg: '#EFF6FF',
                        rowSelectedBg: '#DBEAFE',
                        rowSelectedHoverBg: '#BFDBFE',
                        rowExpandedBg: '#F8FAFC',

                        // Границы и размеры
                        borderColor: '#DCE3ED',
                        headerBorderRadius: 8,
                        cellPaddingBlock: 14,
                        cellPaddingInline: 16,

                        // Текст
                        cellFontSize: 14,
                        cellFontSizeMD: 14,
                        cellFontSizeSM: 13,

                        // Подвал
                        footerBg: '#F8FAFC',
                        footerColor: '#475569',

                        // Скроллбар
                        stickyScrollBarBg: 'rgba(37, 99, 235, 0.45)',
                        stickyScrollBarBorderRadius: 100,
                    },
                },
            }}
        >
            {children}
        </ConfigProvider>
    );
};