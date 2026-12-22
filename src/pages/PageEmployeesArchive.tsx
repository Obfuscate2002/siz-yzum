
import {message, Table, Tag, Typography} from "antd";
import { useDismissedEmployees } from "../hooks/useEmployess.tsx";
import type { Employee } from "../types/employee.ts";
import { RestoreEmployeeButton } from "../components/employees/RestoreEmployeeButton.tsx";
import {UserSwitchOutlined} from "@ant-design/icons";

const formatDateUpdate = (date: string) => {
    if (!date) return "Не указано";

    return new Intl.DateTimeFormat("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(date));
};

const formatDateOfEmployment = (date: string) => {
    if (!date) return "Не указано";

    // Если дата хранится как DD.MM.YYYY, не передаём её в new Date().
    if (/^\d{2}\.\d{2}\.\d{4}$/.test(date)) {
        return date;
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return new Intl.DateTimeFormat("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }).format(parsedDate);
};

export const PageEmployeesArchive = () => {
    const {
        data: dismissedEmployees = [],
        isError,
        isLoading,
        error,
        refetch,
    } = useDismissedEmployees();

    const columns = [
        {
            title: "ФИО",
            dataIndex: "fullName",
            key: "fullName",
        },
        {
            title: "Табельный номер",
            dataIndex: "personnelNumber",
            key: "personnelNumber",
        },
        {
            title: "Подразделение",
            dataIndex: "division",
            key: "division",
            render: (_: unknown, record: Employee) => {
                return record.expand?.division?.name ?? "Не указано";
            },
        },
        {
            title: "Должность по трудовому договору",
            dataIndex: "contractPosition",
            key: "contractPosition",
            render: (_: unknown, record: Employee) => {
                return record.expand?.contractPosition?.name ?? "Не указано";
            },
        },
        {
            title: "Должность по СИЗ",
            dataIndex: "positionRelation",
            key: "positionRelation",
            render: (_: unknown, record: Employee) => {
                return record.expand?.positionRelation?.name ?? "Не указано";
            },
        },
        {
            title: "Обновлено",
            dataIndex: "updated",
            key: "updated",
            render: (_: unknown, record: Employee) => (
                <Tag color="purple">
                    {formatDateUpdate(record.updated)}
                </Tag>
            ),
        },
        {
            title: "Дата приёма на работу",
            dataIndex: "date_of_employment",
            key: "date_of_employment",
            render: (_: unknown, record: Employee) => (
                <Tag color="pink">
                    {formatDateOfEmployment(record.date_of_employment)}
                </Tag>
            ),
        },
        {
            title: "Дата увольнения",
            dataIndex: "date_of_dismissal",
            key: "date_of_dismissal",
            render: (_: unknown, record: Employee) => (
                <Tag color="pink">
                    {formatDateOfEmployment(record.date_of_dismissal)}
                </Tag>
            ),
        },
        {
            title: "Комментарий",
            dataIndex: "comment",
            key: "comment",
            render: (_: unknown, record: Employee) => {
                return record.comment ?? "Не указано";
            },
        },
        {
            title: "Действия",
            key: "actions",
            render: (_: unknown, record: Employee) => (
                <RestoreEmployeeButton
                    employeeId={record.id}
                    onSuccess={() => refetch()}
                />
            ),
        },
    ];

    if (isError) {
        message.error(error.message);
    }

    return (
        <div>
            <Typography.Title level={1}><UserSwitchOutlined /> АРХИВ СОТРУДНИКОВ</Typography.Title>
            <Table
                rowKey="id"
                loading={isLoading}
                dataSource={dismissedEmployees}
                columns={columns}
            />
        </div>

    );
};
