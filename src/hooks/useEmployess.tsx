import {useQuery} from "@tanstack/react-query";
import {getDismissedEmployees, getEmployes} from "../api/employees.api.ts";


export const employeesKey = ['employees'];
export const employeesArchiveKey = ['dismissedEmployees'];

export const useEmployees = () => {
    return useQuery({
        queryKey: employeesKey,
        queryFn: getEmployes,
    })
}


export const useDismissedEmployees = () => {
    return useQuery({
        queryKey: employeesArchiveKey,
        queryFn: getDismissedEmployees
    })
}