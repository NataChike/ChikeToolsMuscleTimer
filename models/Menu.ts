import { Step } from "./Step";

export interface Menu {
    name: string;
    setCount: number;
    prepareMinutes: number;
    prepareSeconds: number;
    restMinutes: number;
    restSeconds: number;
    steps: Step[];
}

export const emptyMenu: Menu = {
    name: "",
    setCount: 0,
    prepareMinutes: 0,
    prepareSeconds: 0,
    restMinutes: 0,
    restSeconds: 0,
    steps: [],
};