export interface Step {
    name: string;
    minutes: number;
    seconds: number;
    restMinutes: number;
    restSeconds: number;
    memo: string;
};

export const emptyStep: Step = {
    name: "",
    minutes: 0,
    seconds: 0,
    restMinutes: 0,
    restSeconds: 0,
    memo: "",
};