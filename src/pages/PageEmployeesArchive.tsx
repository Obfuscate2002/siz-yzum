import {message, Table, Tag} from "antd";
import {useDismissedEmployees} from "../hooks/useEmployess.tsx";
import type {Employee} from "../types/employee.ts";

const formatDateUpdate = (date: string) => {
    if (!date) return;

    return new Intl.DateTimeFormat("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(date));
};

const formatDateOfEmployment = (date: string) => {
    if(!date) return;

    return new Intl.DateTimeFormat("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }).format(new Date(date));
}

export const PageEmployeesArchive =  () => {

    const {
        data: dismissedEmployees = [],
        isError,
        isLoading,
        error
    } = useDismissedEmployees()


    const columns = [
        {
            title: "Табельный номер",
            dataIndex: "personnelNumber",
            key: "personnelNumber",
        },
        {
            title: 'ФИО',
            dataIndex: 'fullName',
            key: 'fullName',
        },
        {
            title: 'Подразделение',
            dataIndex: 'division',
            key: 'division',
            render: (_: unknown, record: Employee) => {
                return record.expand?.division?.name ?? 'Не указано'
            }
        },
        {
            title: 'Должность по трудовому договору',
            dataIndex: 'contractPosition',
            key: 'contractPosition',
            render: (_: unknown, record: Employee) => {
                return record.expand?.contractPosition?.name ?? 'Не указано'
            }
        },
        {
            title: 'Должность по СИЗ',
            dataIndex: 'positionRelation',
            key: 'positionRelation',
            render: (_: unknown, record: Employee) => {
                return record.expand?.positionRelation?.name ?? 'Не указано'
            }
        },
        {
            title: 'Обновлено',
            dataIndex: 'updated',
            key: 'updated',
            render: (_: unknown, record: Employee) => {
                return (
                    <Tag variant={"filled"} color={"purple"}>
                        {formatDateUpdate(record.updated) ?? 'Не указано'}
                    </Tag>)
            }
        },
        {
            title: 'Дата приема на работу',
            dataIndex: 'date_of_employment',
            key: 'date_of_employment',
            render: (_: unknown, record: Employee) => {
                return (
                    <Tag variant={"filled"} color={"pink"}>
                        {formatDateOfEmployment(record.date_of_employment) ?? 'Не указано'}
                    </Tag>
                )
            }

        },
        {
            title: 'Комментарий',
            dataIndex: 'comment',
            key: 'comment',
            render: (_: unknown, record: Employee) => {
                return record.comment ?? 'Не указано'
            }
        },
    ];

    if(isError)(message.error(error.message));

    return (
        <>
            <Table
                loading={isLoading}
                dataSource={dismissedEmployees}
                columns={columns}
            />;
        </>
    )
}