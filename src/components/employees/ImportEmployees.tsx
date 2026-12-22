
import { useRef, useState } from 'react';
import { Button, Upload, message, Modal } from 'antd';
import type { UploadProps } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import { pb } from '../../pocketbase/pocketbase';

type HireDateRow = {
    id?: string;
    personnelNumber?: string | number;
    fullName?: string;
    date_of_employment?: string | number;
};

type EmployeeRecord = {
    id: string;
    personnelNumber: string;
    fullName: string;
    date_of_employment?: string;
};

type ImportError = {
    sheet: string;
    row: number;
    personnelNumber: string;
    reason: string;
};

type ImportEmployeesProps = {
    onSuccess?: () => void;
};

const COLLECTION = 'employees';

const normalize = (value: unknown): string =>
    String(value ?? '').trim();

const normalizeNumber = (value: unknown): string => {
    const valueString = normalize(value);

    if (/^\d+$/.test(valueString)) {
        return valueString.replace(/^0+(?=\d)/, '');
    }

    return valueString.toLowerCase();
};

const normalizeName = (value: unknown): string =>
    normalize(value)
        .replace(/\s+/g, ' ')
        .toLocaleLowerCase('ru-RU');

const parseHireDate = (value: unknown): string | null => {
    if (value === null || value === undefined || value === '') {
        return null;
    }

    // Excel serial date.
    if (typeof value === 'number' && Number.isFinite(value)) {
        const date = XLSX.SSF.parse_date_code(value);

        if (!date) return null;

        const isoDate = new Date(
            Date.UTC(date.y, date.m - 1, date.d),
        );

        return isoDate.toISOString();
    }

    const stringValue = normalize(value);

    // Формат DD.MM.YYYY.
    const ruDate = stringValue.match(
        /^(\d{2})\.(\d{2})\.(\d{4})$/,
    );

    if (ruDate) {
        const [, day, month, year] = ruDate;

        const date = new Date(
            Date.UTC(Number(year), Number(month) - 1, Number(day)),
        );

        if (
            date.getUTCFullYear() !== Number(year) ||
            date.getUTCMonth() !== Number(month) - 1 ||
            date.getUTCDate() !== Number(day)
        ) {
            return null;
        }

        return date.toISOString();
    }

    // ISO date.
    const isoDate = stringValue.match(
        /^(\d{4})-(\d{2})-(\d{2})$/,
    );

    if (isoDate) {
        const [, year, month, day] = isoDate;

        const date = new Date(
            Date.UTC(Number(year), Number(month) - 1, Number(day)),
        );

        if (
            date.getUTCFullYear() !== Number(year) ||
            date.getUTCMonth() !== Number(month) - 1 ||
            date.getUTCDate() !== Number(day)
        ) {
            return null;
        }

        return date.toISOString();
    }

    // ISO timestamp.
    const parsed = new Date(stringValue);

    if (Number.isNaN(parsed.getTime())) {
        return null;
    }

    return parsed.toISOString();
};

const delay = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

export const ImportEmployees = ({
                                    onSuccess,
                                }: ImportEmployeesProps) => {
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState('');
    const runningRef = useRef(false);

    const handleFile: NonNullable<UploadProps['beforeUpload']> = async (
        file,
    ) => {
        if (runningRef.current) return false;

        runningRef.current = true;
        setLoading(true);

        try {
            // 1. Читаем Excel.
            const buffer = await file.arrayBuffer();

            const workbook = XLSX.read(buffer, {
                type: 'array',
                cellDates: false,
            });

            const existingSheet = workbook.Sheets['update_existing'];
            const newSheet = workbook.Sheets['new_employees_dates'];

            if (!existingSheet && !newSheet) {
                message.error(
                    'Не найдены листы update_existing и new_employees_dates.',
                );
                return false;
            }

            // 2. Читаем строки обоих листов.
            const existingRows: HireDateRow[] = existingSheet
                ? XLSX.utils.sheet_to_json<HireDateRow>(
                    existingSheet,
                    { defval: '', raw: true },
                )
                : [];

            const newRows: HireDateRow[] = newSheet
                ? XLSX.utils.sheet_to_json<HireDateRow>(
                    newSheet,
                    { defval: '', raw: true },
                )
                : [];

            const rowsToProcess = [
                ...existingRows.map((row, index) => ({
                    row,
                    sheet: 'update_existing',
                    rowNumber: index + 2,
                    requireId: true,
                })),
                ...newRows.map((row, index) => ({
                    row,
                    sheet: 'new_employees_dates',
                    rowNumber: index + 2,
                    requireId: false,
                })),
            ];

            if (!rowsToProcess.length) {
                message.warning('В файле нет строк для обработки');
                return false;
            }

            // 3. Проверяем обязательные данные.
            const errors: ImportError[] = [];
            const preparedRows: Array<{
                id?: string;
                personnelNumber: string;
                fullName: string;
                date: string;
                sheet: string;
                rowNumber: number;
                requireId: boolean;
            }> = [];

            const seen = new Set<string>();

            for (const item of rowsToProcess) {
                const { row } = item;

                const id = normalize(row.id);
                const personnelNumber = normalizeNumber(
                    row.personnelNumber,
                );
                const fullName = normalizeName(row.fullName);
                const date = parseHireDate(row.date_of_employment);

                if (!personnelNumber || !fullName || !date) {
                    errors.push({
                        sheet: item.sheet,
                        row: item.rowNumber,
                        personnelNumber,
                        reason: 'Нет табельного номера, ФИО или корректной даты',
                    });
                    continue;
                }

                if (item.requireId && !id) {
                    errors.push({
                        sheet: item.sheet,
                        row: item.rowNumber,
                        personnelNumber,
                        reason: 'Для существующей записи не указан PocketBase ID',
                    });
                    continue;
                }

                const uniqueKey = `${personnelNumber}_${date}`;

                if (seen.has(uniqueKey)) {
                    errors.push({
                        sheet: item.sheet,
                        row: item.rowNumber,
                        personnelNumber,
                        reason: 'Повторная строка с такой датой',
                    });
                    continue;
                }

                seen.add(uniqueKey);

                preparedRows.push({
                    id,
                    personnelNumber,
                    fullName,
                    date,
                    sheet: item.sheet,
                    rowNumber: item.rowNumber,
                    requireId: item.requireId,
                });
            }

            if (!preparedRows.length) {
                console.table(errors);
                message.error('Нет корректных дат для импорта');
                return false;
            }

            // 4. Загружаем актуальные записи PocketBase.
            setProgress('Проверяем сотрудников в PocketBase...');

            const employees = await pb
                .collection(COLLECTION)
                .getFullList<EmployeeRecord>({
                    fields: 'id,personnelNumber,fullName,date_of_employment',
                });

            const employeesById = new Map(
                employees.map((employee) => [
                    employee.id,
                    employee,
                ]),
            );

            const employeesByNumber = new Map<string, EmployeeRecord[]>();

            for (const employee of employees) {
                const number = normalizeNumber(employee.personnelNumber);

                if (!number) continue;

                const list = employeesByNumber.get(number) ?? [];
                list.push(employee);
                employeesByNumber.set(number, list);
            }

            // 5. Формируем безопасный список обновлений.
            const updates: Array<{
                employeeId: string;
                personnelNumber: string;
                date: string;
                rowNumber: number;
                sheet: string;
            }> = [];

            let alreadyFilled = 0;
            let notFound = 0;

            for (const item of preparedRows) {
                let employee: EmployeeRecord | undefined;

                if (item.requireId) {
                    employee = employeesById.get(item.id!);

                    if (!employee) {
                        errors.push({
                            sheet: item.sheet,
                            row: item.rowNumber,
                            personnelNumber: item.personnelNumber,
                            reason: 'Запись с указанным ID не найдена',
                        });
                        notFound++;
                        continue;
                    }

                    if (
                        normalizeNumber(employee.personnelNumber) !==
                        item.personnelNumber ||
                        normalizeName(employee.fullName) !== item.fullName
                    ) {
                        errors.push({
                            sheet: item.sheet,
                            row: item.rowNumber,
                            personnelNumber: item.personnelNumber,
                            reason: 'ID, табельный номер или ФИО не совпадают',
                        });
                        continue;
                    }
                } else {
                    const matches =
                        employeesByNumber.get(item.personnelNumber) ?? [];

                    const exactMatches = matches.filter(
                        (candidate) =>
                            normalizeName(candidate.fullName) ===
                            item.fullName,
                    );

                    if (exactMatches.length !== 1) {
                        errors.push({
                            sheet: item.sheet,
                            row: item.rowNumber,
                            personnelNumber: item.personnelNumber,
                            reason:
                                exactMatches.length === 0
                                    ? 'Сотрудник ещё не найден в базе'
                                    : 'Найдено несколько совпадений',
                        });
                        notFound++;
                        continue;
                    }

                    employee = exactMatches[0];
                }

                // Не перезаписываем уже заполненную дату.
                if (normalize(employee.date_of_employment)) {
                    alreadyFilled++;
                    continue;
                }

                updates.push({
                    employeeId: employee.id,
                    personnelNumber: item.personnelNumber,
                    date: item.date,
                    rowNumber: item.rowNumber,
                    sheet: item.sheet,
                });
            }

            if (!updates.length) {
                console.table(errors);

                message.info(
                    `Обновлять нечего. Уже заполнено: ${alreadyFilled}. Не найдено: ${notFound}.`,
                );

                return false;
            }

            // 6. Подтверждение перед записью.
            const confirmed = await new Promise<boolean>((resolve) => {
                Modal.confirm({
                    title: 'Подтверждение обновления дат',
                    content: (
                        <div>
                            <p>
                                Будет заполнено дат приёма:{' '}
                                <b>{updates.length}</b>
                            </p>
                            <p>
                                Уже заполнено и будет пропущено:{' '}
                                <b>{alreadyFilled}</b>
                            </p>
                            <p>
                                Не найдено или не совпало:{' '}
                                <b>{notFound}</b>
                            </p>
                            <p>
                                Будет изменено только поле
                                date_of_employment.
                            </p>
                            <p>Продолжить?</p>
                        </div>
                    ),
                    okText: 'Заполнить даты',
                    cancelText: 'Отмена',
                    onOk: () => resolve(true),
                    onCancel: () => resolve(false),
                });
            });

            if (!confirmed) {
                message.info('Импорт отменён');
                return false;
            }

            // 7. Обновляем только date_of_employment.
            let updated = 0;

            for (const [index, item] of updates.entries()) {
                setProgress(
                    `Обновление ${index + 1} из ${updates.length}...`,
                );

                try {
                    await pb.collection(COLLECTION).update(
                        item.employeeId,
                        {
                            date_of_employment: item.date,
                        },
                    );

                    updated++;
                    await delay(100);
                } catch (error) {
                    errors.push({
                        sheet: item.sheet,
                        row: item.rowNumber,
                        personnelNumber: item.personnelNumber,
                        reason:
                            error instanceof Error
                                ? error.message
                                : 'Ошибка обновления PocketBase',
                    });
                }
            }

            // 8. Отчёт.
            console.info('Импорт дат приёма завершён', {
                total: rowsToProcess.length,
                updated,
                alreadyFilled,
                notFound,
                errors,
            });

            if (errors.length) {
                console.table(errors);

                message.warning(
                    `Заполнено: ${updated}. Уже заполнено: ${alreadyFilled}. Ошибок: ${errors.length}.`,
                );
            } else {
                message.success(
                    `Готово! Заполнено дат: ${updated}. Уже заполнено: ${alreadyFilled}.`,
                );
            }

            if (updated > 0) {
                onSuccess?.();
            }

            return false;
        } catch (error) {
            console.error('Ошибка импорта дат приёма:', error);

            message.error(
                error instanceof Error
                    ? error.message
                    : 'Не удалось импортировать даты',
            );

            return false;
        } finally {
            runningRef.current = false;
            setLoading(false);
            setProgress('');
        }
    };

    return (
        <Upload
            accept=".xlsx,.xls"
            showUploadList={false}
            beforeUpload={handleFile}
            maxCount={1}
        >
            <Button
                icon={<UploadOutlined />}
                loading={loading}
                disabled={loading}
            >
                {loading
                    ? progress || 'Импорт дат...'
                    : 'Импорт дат приёма из Excel'}
            </Button>
        </Upload>
    );
};
