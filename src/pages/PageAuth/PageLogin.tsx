
import { useState } from "react";
import { Button, Card, Form, Input, Typography, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { pb } from "../../pocketbase/pocketbase.ts";
import {useNavigate} from "react-router";

const { Title, Text } = Typography;

type LoginFormValues = {
    email: string;
    password: string;
};

export const PageLogin = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const handleLogin = async (values: LoginFormValues) => {
        try {
            setLoading(true);

            await pb.collection("users").authWithPassword(
                values.email,
                values.password
            );

            message.success("Вы успешно авторизовались!");

            navigate("/dashboard", { replace: true });
        } catch (error) {
            console.error("Ошибка авторизации:", error);
            message.error("Неверный логин или пароль");
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
            <Card className="w-full max-w-md shadow-lg" bordered={false}>
                <div className="text-center mb-8">
                    <Title level={2}>Авторизация</Title>
                    <Text type="secondary">
                        Войдите в систему учёта СИЗ
                    </Text>
                </div>

                <Form
                    layout="vertical"
                    onFinish={handleLogin}
                    autoComplete="on"
                >
                    <Form.Item
                        label="Электронная почта"
                        name="email"
                        rules={[
                            { required: true, message: "Введите электронную почту" },
                            { type: "email", message: "Введите корректную почту" }
                        ]}
                    >
                        <Input
                            size="large"
                            prefix={<UserOutlined />}
                            placeholder="Введите email"
                        />
                    </Form.Item>

                    <Form.Item
                        label="Пароль"
                        name="password"
                        rules={[
                            { required: true, message: "Введите пароль" }
                        ]}
                    >
                        <Input.Password
                            size="large"
                            prefix={<LockOutlined />}
                            placeholder="Введите пароль"
                        />
                    </Form.Item>

                    <Button
                        type="primary"
                        htmlType="submit"
                        size="large"
                        block
                        loading={loading}
                    >
                        Войти
                    </Button>
                </Form>
            </Card>
        </div>
    );
};
