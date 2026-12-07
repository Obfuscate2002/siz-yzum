
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Alert, Card, Spin, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import {pb} from "../pocketbase/pocketbase.ts";

const { Title, Text } = Typography;

type WearPeriodUnit = "day" | "month" | "year";

interface IssuanceItem {
    id: string;
    statement: string;
    employee: string;
    nomenclature: string;
    warehouse_nomenclature: string;
    issueDate?: string;
    wearPeriod?: number;
    wearPeriodUnit?: WearPeriodUnit;
    unit?: string;
    quantity: number;

    expand?: {
        statement?: {
            id: string;
            statementDate: string;
        };
        employee?: {
            id: string;
            fullName: string;
            personnelNumber: string;
        };
        warehouse_nomenclature?: {
            id: string;
            name: string;
        };
    };
}

interface UpcomingIssuance extends IssuanceItem {
    nextIssueDate: string;
    daysLeft: number;
}

const getNextIssueDate = (item: IssuanceItem) => {
    const issueDate =
        item.issueDate || item.expand?.statement?.statementDate;

    if (
        !issueDate ||
        !item.wearPeriod ||
        !item.wearPeriodUnit
    ) {
        return null;
    }

    return dayjs(issueDate).add(
        item.wearPeriod,
        item.wearPeriodUnit
    );
};

const getUpcomingIssuances = async (): Promise<UpcomingIssuance[]> => {
    const records = await pb
        .collection("ppe_issuance_statement_items")
        .getFullList<IssuanceItem>({
            expand: "employee,warehouse_nomenclature,statement",
        });

    const today = dayjs().startOf("day");

    return records
        .map((item) => {
            const nextDate = getNextIssueDate(item);

            if (!nextDate) return null;

            const daysLeft = nextDate.startOf("day").diff(today, "day");

            return {
                ...item,
                nextIssueDate: nextDate.format("YYYY-MM-DD"),
                daysLeft,
            };
        })
        .filter(
            (item): item is UpcomingIssuance =>
                item !== null && item.daysLeft <= 30
        )
        .sort((a, b) => a.daysLeft - b.daysLeft);
};

export const PageDashboard = () => {
    const { data = [], isLoading, isError } = useQuery({
        queryKey: ["dashboard-upcoming-issuances"],
        queryFn: getUpcomingIssuances,
    });

    const overdueCount = useMemo(
        () => data.filter((item) => item.daysLeft < 0).length,
        [data]
    );

    const upcomingCount = data.length - overdueCount;

    const columns: ColumnsType<UpcomingIssuance> = [
        {
            title: "Сотрудник",
            key: "employee",
            render: (_, record) => (
                <div>
                    <div>
                        {record.expand?.employee?.fullName ?? "Не указан"}
                    </div>
                    <Text type="secondary">
                        Таб. № {record.expand?.employee?.personnelNumber ?? "—"}
                    </Text>
                </div>
            ),
        },
        {
            title: "Наименование СИЗ",
            key: "nomenclature",
            render: (_, record) =>
                record.nomenclature ||
                record.expand?.warehouse_nomenclature?.name ||
                "Не указано",
        },
        {
            title: "Дата следующей выдачи",
            dataIndex: "nextIssueDate",
            key: "nextIssueDate",
            render: (date: string) => dayjs(date).format("DD.MM.YYYY"),
        },
        {
            title: "Осталось",
            dataIndex: "daysLeft",
            key: "daysLeft",
            render: (days: number) => {
                if (days < 0) {
                    return (
                        <Tag color="red">
                            Просрочено на {Math.abs(days)} дн.
                        </Tag>
                    );
                }

                if (days === 0) {
                    return <Tag color="red">Сегодня</Tag>;
                }

                return (
                    <Tag color="orange">
                        Через {days} дн.
                    </Tag>
                );
            },
        },
    ];

    if (isLoading) {
        return (
            <div className="flex justify-center p-10">
                <Spin size="large" />
            </div>
        );
    }

    if (isError) {
        return (
            <Alert
                type="error"
                message="Не удалось загрузить сроки выдачи СИЗ"
            />
        );
    }

    return (
        <div className="p-4">
            <Title level={2}>Панель управления</Title>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <Card>
                    <Text type="secondary">Просроченные выдачи</Text>
                    <Title level={2} type="danger">
                        {overdueCount}
                    </Title>
                </Card>

                <Card>
                    <Text type="secondary">
                        Выдачи в ближайшие 30 дней
                    </Text>
                    <Title level={2} type="warning">
                        {upcomingCount}
                    </Title>
                </Card>
            </div>

            <Card>
                <Title level={4}>
                    Приближающиеся сроки выдачи СИЗ
                </Title>

                <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={data}
                    pagination={{ pageSize: 10 }}
                    locale={{
                        emptyText: "Нет приближающихся сроков выдачи",
                    }}
                    scroll={{ x: 700 }}
                />
            </Card>
        </div>
    );
};
