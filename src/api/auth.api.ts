import {pb} from "../pocketbase/pocketbase.ts";

export interface LoginData {
    email: string;
    password: string;
}

export const login = async ({email, password}: LoginData) => {
    return await pb.collection('users').authWithPassword(email, password);
}

export const logout = () => {
    pb.authStore.clear()
}

export const getCurrentUser = async () => {
    return await pb.authStore.record
}