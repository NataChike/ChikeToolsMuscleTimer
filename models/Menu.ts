import { Step } from "./Step";

export interface Menu {
    name: string;
    setCount: number;
    prepareMinutes: number;
    prepareSeconds: number;
    restSetMinutes: number;
    restSetSeconds: number;
    steps: Step[];
}

export const emptyMenu: Menu = {
    name: "",
    setCount: 0,
    prepareMinutes: 0,
    prepareSeconds: 0,
    restSetMinutes: 0,
    restSetSeconds: 0,
    steps: [],
};