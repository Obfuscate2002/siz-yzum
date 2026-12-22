
import { Button, Popconfirm, message } from "antd";
import { UndoOutlined } from "@ant-design/icons";
import { pb } from "../../pocketbase/pocketbase";
import {useQueryClient} from "@tanstack/react-query";

interface RestoreEmployeeButtonProps {
    employeeId: string;
                            onSuccess?: () => void;
}

export const RestoreEmployeeButton = ({
                                          employeeId,
                                          onSuccess,
                                      }: RestoreEmployeeButtonProps) => {
    const queryClient = useQueryClient();

    const handleRestore = async () => {
        try {
            await pb.collection("employees").update(employeeId, {
                isActive: true,
                date_of_dismissal: "",
                status: "active",
            });

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['employees'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['dismissedEmployees'],
                })
            ])

            message.success("Сотрудник восстановлен");
            onSuccess?.();
        } catch (error) {
            console.error("Ошибка восстановления:", error);
            message.error("Не удалось восстановить сотрудника");
        }
    };

    return (
        <Popconfirm
            title="Восстановить сотрудника?"
            description="Он снова появится среди действующих сотрудников."
            okText="Восстановить"
            cancelText="Отмена"
            onConfirm={handleRestore}
        >
            <Button
                type="primary"
                icon={<UndoOutlined />}
            >
                Восстановить
            </Button>
        </Popconfirm>
    );
};
