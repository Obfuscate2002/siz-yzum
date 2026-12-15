export const sortText = (a: unknown, b: unknown) =>
    String(a ?? '').localeCompare(String(b ?? ''), 'ru', {
        sensitivity: 'base',
        numeric: true,
    })


